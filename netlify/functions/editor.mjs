import { createHmac, createSign, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getStore } from "@netlify/blobs";
import {
  applyEditsToSource,
  mergeDraftEdits,
  normalizeEdit,
  normalizeSourcePath,
} from "./editor-core.mjs";

export const config = { path: "/*" };

const publicSite = "https://datatous.github.io";
const repository = process.env.GITHUB_REPOSITORY || "datatous/datatous.github.io";
const branch = process.env.GITHUB_BRANCH || "master";
const draftKey = "current-draft";
const sessionCookie = "__Host-axhub-admin";
const maxRequestBytes = 512 * 1024;
const maxEdits = 100;
const sessionLifetime = 8 * 60 * 60;
const runtimeRoot = process.env.LAMBDA_TASK_ROOT || process.cwd();

function json(status, body, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
}

function html(status, body, headers = {}) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      ...headers,
    },
  });
}

function secretsReady() {
  return Boolean(
    process.env.AX_ADMIN_PASSWORD?.length >= 16 &&
    process.env.AX_SESSION_SECRET?.length >= 32 &&
    process.env.GITHUB_APP_ID &&
    process.env.GITHUB_PRIVATE_KEY
  );
}

function constantTimeEqual(left, right) {
  const a = createHmac("sha256", "axhub-admin-password").update(left).digest();
  const b = createHmac("sha256", "axhub-admin-password").update(right).digest();
  return timingSafeEqual(a, b);
}

function signSession(expiry) {
  const payload = Buffer.from(JSON.stringify({ exp: expiry })).toString("base64url");
  const signature = createHmac("sha256", process.env.AX_SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

function validSession(request) {
  if (!process.env.AX_SESSION_SECRET) return false;
  const cookie = request.headers.get("cookie") || "";
  const value = cookie.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${sessionCookie}=`))
    ?.slice(sessionCookie.length + 1);
  if (!value) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;
  const expected = createHmac("sha256", process.env.AX_SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  if (!constantTimeEqual(signature, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return Number.isInteger(parsed.exp) && parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

function sessionCookieHeader(value, maxAge) {
  return `${sessionCookie}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;
}

function requireSameOrigin(request) {
  const origin = request.headers.get("origin");
  return Boolean(origin && origin === new URL(request.url).origin);
}

async function readJson(request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > maxRequestBytes) throw Object.assign(new Error("요청 크기가 너무 커요."), { status: 413 });
  const text = await request.text();
  if (Buffer.byteLength(text, "utf8") > maxRequestBytes) {
    throw Object.assign(new Error("요청 크기가 너무 커요."), { status: 413 });
  }
  try {
    return JSON.parse(text);
  } catch {
    throw Object.assign(new Error("요청 내용을 JSON으로 읽을 수 없어요."), { status: 400 });
  }
}

function blobStore() {
  // Strong reads: publishing must see the draft that was just saved.
  return getStore({ name: "axhub-admin-drafts", consistency: "strong" });
}

async function getDraft() {
  return (await blobStore().get(draftKey, { type: "json" })) || { baseSha: null, edits: [] };
}

function appJwt() {
  const appId = process.env.GITHUB_APP_ID;
  const key = process.env.GITHUB_PRIVATE_KEY.replaceAll("\\n", "\n");
  const now = Math.floor(Date.now() / 1000);
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iat: now - 60,
    exp: now + 8 * 60,
    iss: appId,
  })}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  return `${unsigned}.${signer.sign(key, "base64url")}`;
}

async function githubRequest(path, token, options = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = response.status === 404
      ? "GitHub 원본 파일을 찾지 못했어요."
      : response.status === 409 || response.status === 422
        ? "master가 바뀌었거나 GitHub가 변경을 거부했어요. 초안은 그대로 보존했어요."
        : `GitHub 요청에 실패했어요 (${response.status}).`;
    throw Object.assign(new Error(message), { status: response.status, githubBody: body });
  }
  return body;
}

async function installationToken() {
  const appToken = appJwt();
  const installation = await githubRequest(
    `/repos/${repository}/installation`,
    appToken
  );
  const created = await githubRequest(
    `/app/installations/${installation.id}/access_tokens`,
    appToken,
    { method: "POST", body: "{}" }
  );
  return created.token;
}

async function branchHead(token) {
  const ref = await githubRequest(
    `/repos/${repository}/git/ref/heads/${encodeURIComponent(branch)}`,
    token
  );
  return ref.object.sha;
}

async function fileAtRef(token, path, ref) {
  const normalized = normalizeSourcePath(path);
  const encoded = normalized.split("/").map(encodeURIComponent).join("/");
  const file = await githubRequest(
    `/repos/${repository}/contents/${encoded}?ref=${encodeURIComponent(ref)}`,
    token
  );
  if (file.type !== "file") throw new Error("텍스트 원본 파일이 아니에요.");
  let encodedContent = file.content;
  if (!encodedContent) {
    const blob = await githubRequest(`/repos/${repository}/git/blobs/${file.sha}`, token);
    encodedContent = blob.content;
  }
  return Buffer.from(encodedContent.replace(/\s/g, ""), "base64").toString("utf8");
}

// Unrelated commits on the branch must not block a draft; only its own source files matter.
async function changedDraftFiles(token, baseSha, headSha, edits) {
  if (!baseSha || baseSha === headSha) return [];
  const read = (path, ref) => fileAtRef(token, path, ref).catch((error) => {
    if (error.status === 404) return null;
    throw error;
  });
  const checks = await Promise.all([...new Set(edits.map((edit) => edit.src))].map(async (path) => {
    const [before, now] = await Promise.all([read(path, baseSha), read(path, headSha)]);
    return before === null || before !== now ? path : null;
  }));
  return checks.filter(Boolean);
}

function staleDraftMessage(paths) {
  return `초안을 저장한 뒤 원본이 바뀌었어요: ${paths.join(", ")}. 초안은 보존했어요. 초안 목록에서 이 파일의 항목을 뺀 뒤 새 화면에서 다시 고쳐 주세요.`;
}

async function loadAdminAsset(name) {
  const safe = new Set(["admin.html", "admin-console.css", "admin-console.js"]);
  if (!safe.has(name)) throw new Error("관리 화면 파일을 찾지 못했어요.");
  return readFile(join(runtimeRoot, "tools", name), "utf8");
}

function loginPage(error = "") {
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>AX Hub 관리 로그인</title>
<style>
:root{color-scheme:dark;font-family:Pretendard,"Segoe UI",sans-serif;background:#0c1320;color:#e8eef8}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px}
main{width:min(100%,420px);padding:36px;border:1px solid #29374a;border-radius:20px;background:#121d2c;box-shadow:0 24px 80px #0005}
.mark{font:700 13px "Segoe UI",sans-serif;letter-spacing:.16em;color:#81aefc}
h1{font-size:28px;letter-spacing:-.04em;margin:28px 0 8px}p{color:#a7b5c8;line-height:1.6}
label{display:block;font-size:14px;margin:26px 0 8px}input{width:100%;padding:14px;border:1px solid #3b4a60;border-radius:10px;background:#0c1320;color:#fff;font:inherit}
input:focus-visible,button:focus-visible{outline:3px solid #83b4ff;outline-offset:3px}
button{width:100%;margin-top:14px;padding:13px;border:0;border-radius:10px;background:#77a9ff;color:#081324;font:inherit;font-size:15px;font-weight:700;cursor:pointer}
.error{min-height:24px;color:#ff9d9d;font-size:14px}small{display:block;margin-top:22px;color:#8292a8;line-height:1.5}
</style></head><body><main><span class="mark">AX HUB / EDITOR</span><h1>관리자 로그인</h1>
<p>AX Hub 편집 권한을 확인해요.</p><form id="login"><label for="password">공유 비밀번호</label>
<input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
<button type="submit">관리 화면 열기</button><div class="error" id="error" role="status">${escapeHtml(error)}</div></form>
<small>비밀번호는 서버에서 확인하고, 브라우저에는 로그인 상태만 안전한 쿠키로 남겨요.</small></main>
<script>
document.querySelector("#login").addEventListener("submit",async function(event){
 event.preventDefault();const button=this.querySelector("button");const error=document.querySelector("#error");
 button.disabled=true;error.textContent="로그인 확인 중";
 try{const response=await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:this.password.value})});
 const body=await response.json();if(!response.ok)throw new Error(body.error||"로그인할 수 없어요.");location.href="/admin";
 }catch(e){error.textContent=e.message;button.disabled=false;this.password.value="";this.password.focus();}
});
</script></body></html>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

async function proxyPage(request, requireAuth) {
  if (requireAuth && !validSession(request)) return json(401, { ok: false, error: "로그인이 만료됐어요." });
  const incoming = new URL(request.url);
  const path = incoming.pathname.startsWith("/preview/")
    ? incoming.pathname.slice("/preview".length)
    : incoming.pathname === "/preview" ? "/" : incoming.pathname;
  // Set the parts separately: "//host/" joined as a string would load another site on the admin origin.
  const upstream = new URL(publicSite);
  upstream.pathname = path;
  upstream.search = incoming.search;
  const response = await fetch(upstream, {
    method: request.method === "HEAD" ? "HEAD" : "GET",
    headers: { "User-Agent": "AX-Hub-Private-Editor/1.0" },
    redirect: "follow",
  });
  const headers = new Headers();
  for (const name of ["content-type", "etag", "last-modified", "content-length"]) {
    const value = response.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", requireAuth ? "no-store" : "public, max-age=60");
  if (request.method === "HEAD" || !response.headers.get("content-type")?.includes("text/html")) {
    return new Response(request.method === "HEAD" ? null : response.body, {
      status: response.status,
      headers,
    });
  }
  let body = await response.text();
  const origin = incoming.origin;
  body = body.replaceAll(publicSite, origin);
  if (requireAuth) {
    const marker = "<script>window.AXHUB_ADMIN_REMOTE=true;</script>";
    body = /<\/head>/i.test(body)
      ? body.replace(/<\/head>/i, `${marker}</head>`)
      : `${marker}${body}`;
  }
  headers.delete("content-length");
  return new Response(body, { status: response.status, headers });
}

async function pageList() {
  const headers = { "User-Agent": "AX-Hub-Editor" };
  const [response, titles] = await Promise.all([
    fetch(`${publicSite}/sitemap.xml`, { headers }),
    // Titles are a convenience; without them the list falls back to addresses.
    fetch(`${publicSite}/search/index.json`, { headers })
      .then((result) => result.json())
      .then((items) => new Map(items.map((item) => [new URL(item.url, publicSite).pathname, item.title])))
      .catch(() => new Map()),
  ]);
  if (!response.ok) throw new Error("공개 사이트의 페이지 목록을 가져오지 못했어요.");
  const xml = await response.text();
  const paths = [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)]
    .map((match) => {
      try {
        const url = new URL(match[1].trim());
        return url.origin === publicSite ? url.pathname : null;
      } catch {
        return null;
      }
    })
    // Files such as PDFs and the numbered list pages have no text of their own to edit.
    .filter((path) => path && /(\/|\.html)$/.test(path) && !/^\/page\d+\/$/.test(path));
  return [...new Set(paths)].sort((a, b) => a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b))
    .map((path) => ({
      path,
      title: path === "/" ? "홈" : titles.get(path) || decodeURIComponent(path.replace(/^\/|\/$/g, "")).replaceAll("/", " · "),
    }));
}

async function handleLogin(request) {
  if (
    !process.env.AX_ADMIN_PASSWORD ||
    process.env.AX_ADMIN_PASSWORD.length < 16 ||
    !process.env.AX_SESSION_SECRET ||
    process.env.AX_SESSION_SECRET.length < 32
  ) {
    return json(503, { ok: false, error: "16자 이상 비밀번호와 32자 이상 세션 키를 먼저 설정해 주세요." });
  }
  if (!requireSameOrigin(request)) return json(403, { ok: false, error: "같은 사이트에서만 로그인할 수 있어요." });
  const body = await readJson(request);
  if (typeof body.password !== "string" || !constantTimeEqual(body.password, process.env.AX_ADMIN_PASSWORD)) {
    return json(401, { ok: false, error: "비밀번호가 맞지 않아요." });
  }
  const expiry = Math.floor(Date.now() / 1000) + sessionLifetime;
  return json(200, { ok: true }, {
    "Set-Cookie": sessionCookieHeader(signSession(expiry), sessionLifetime),
  });
}

async function handleSave(request) {
  if (!requireSameOrigin(request)) return json(403, { ok: false, error: "같은 사이트에서만 저장할 수 있어요." });
  const body = await readJson(request);
  if (!Array.isArray(body.edits) || body.edits.length === 0) {
    return json(400, { ok: false, error: "저장할 문구가 없어요." });
  }
  if (body.edits.length > maxEdits) return json(413, { ok: false, error: `한 번에 ${maxEdits}건까지만 저장할 수 있어요.` });

  const draft = await getDraft();
  const results = new Array(body.edits.length);
  const additions = [];
  let combined = draft.edits;
  let baseSha = draft.baseSha;
  body.edits.forEach((value, index) => {
    try {
      const edit = normalizeEdit(value);
      if (edit.original === edit.updated) {
        combined = mergeDraftEdits(combined, [edit]);
        results[index] = { ok: true, message: "초안에서 뺐어요." };
      } else {
        additions.push({ edit, index });
      }
    } catch (error) {
      results[index] = { ok: false, message: error.message };
    }
  });

  // Taking edits out needs no source check, so a stale draft can always be cleaned up.
  if (additions.length) {
    const token = await installationToken();
    const headSha = await branchHead(token);
    const changed = await changedDraftFiles(token, baseSha, headSha, combined);
    if (changed.length) return json(409, { ok: false, error: staleDraftMessage(changed) });
    baseSha = headSha;
    const sourceCache = new Map();
    for (const { edit, index } of additions) {
      try {
        if (!sourceCache.has(edit.src)) {
          sourceCache.set(edit.src, await fileAtRef(token, edit.src, headSha));
        }
        const candidate = mergeDraftEdits(combined, [edit]);
        const sameFile = candidate.filter((item) => item.src === edit.src);
        const check = applyEditsToSource(sourceCache.get(edit.src), sameFile);
        const invalid = check.results.find((item) => !item.ok);
        if (invalid) {
          results[index] = { ok: false, message: invalid.message };
          continue;
        }
        combined = candidate;
        results[index] = { ok: true, message: "비공개 초안에 저장했어요." };
      } catch (error) {
        results[index] = { ok: false, message: error.message || "초안을 저장하지 못했어요." };
      }
    }
  }
  const saved = combined.length
    ? { baseSha, edits: combined, updatedAt: new Date().toISOString() }
    : null;
  if (saved) await blobStore().setJSON(draftKey, saved);
  else await blobStore().delete(draftKey);
  return json(200, {
    ok: results.every((result) => result?.ok),
    results,
    draft_count: combined.length,
  });
}

async function handlePublish(request) {
  if (!requireSameOrigin(request)) return json(403, { ok: false, error: "같은 사이트에서만 배포할 수 있어요." });
  const body = await readJson(request);
  const draft = await getDraft();
  if (!draft.edits.length) return json(400, { ok: false, error: "배포할 초안이 없어요." });

  // Publish only the draft that was on screen when the user confirmed.
  if (body?.updated_at !== draft.updatedAt) {
    return json(409, { ok: false, error: "확인한 뒤에 초안이 바뀌었어요. 목록을 다시 확인하고 배포해 주세요." });
  }

  const token = await installationToken();
  const headSha = await branchHead(token);
  const changed = await changedDraftFiles(token, draft.baseSha, headSha, draft.edits);
  if (changed.length) return json(409, { ok: false, error: staleDraftMessage(changed) });
  const commitData = await githubRequest(
    `/repos/${repository}/git/commits/${headSha}`,
    token
  );
  const byPath = new Map();
  for (const edit of draft.edits) {
    if (!byPath.has(edit.src)) byPath.set(edit.src, []);
    byPath.get(edit.src).push(edit);
  }

  const tree = [];
  for (const [path, edits] of byPath) {
    const source = await fileAtRef(token, path, headSha);
    const applied = applyEditsToSource(source, edits);
    const failure = applied.results.find((result) => !result.ok);
    if (failure) return json(409, { ok: false, error: `${path}: ${failure.message} 초안은 보존했어요.` });
    const blob = await githubRequest(`/repos/${repository}/git/blobs`, token, {
      method: "POST",
      body: JSON.stringify({
        content: Buffer.from(applied.source, "utf8").toString("base64"),
        encoding: "base64",
      }),
    });
    tree.push({ path, mode: "100644", type: "blob", sha: blob.sha });
  }
  const createdTree = await githubRequest(`/repos/${repository}/git/trees`, token, {
    method: "POST",
    body: JSON.stringify({ base_tree: commitData.tree.sha, tree }),
  });
  const commit = await githubRequest(`/repos/${repository}/git/commits`, token, {
    method: "POST",
    body: JSON.stringify({
      message: `Update AX Hub copy (${tree.length} files)`,
      tree: createdTree.sha,
      parents: [headSha],
    }),
  });
  await githubRequest(`/repos/${repository}/git/refs/heads/${encodeURIComponent(branch)}`, token, {
    method: "PATCH",
    body: JSON.stringify({ sha: commit.sha, force: false }),
  });
  await blobStore().delete(draftKey);
  return json(200, {
    ok: true,
    commit: commit.sha,
    commit_url: `https://github.com/${repository}/commit/${commit.sha}`,
    files: tree.length,
    message: "master에 반영했어요. GitHub Pages 배포가 시작됐어요.",
  });
}

export default async function handler(request) {
  const url = new URL(request.url);
  const path = decodeURIComponent(url.pathname);
  try {
    if (path === "/api/login" && request.method === "POST") return await handleLogin(request);
    if (path === "/api/health" && request.method === "GET") {
      if (!validSession(request)) return json(401, { ok: false, error: "로그인이 필요해요." });
      return json(200, { ok: true, configured: secretsReady() });
    }

    const isAdminAsset = path === "/admin" || path === "/admin/" ||
      path === "/admin-console.css" || path === "/admin-console.js";
    const isApi = path.startsWith("/api/");
    const isPreview = path === "/preview" || path.startsWith("/preview/");
    if (isAdminAsset || isApi || isPreview) {
      if (!validSession(request)) {
        if (isAdminAsset && request.method === "GET") return html(200, loginPage());
        return json(401, { ok: false, error: "로그인이 만료됐어요. 다시 로그인해 주세요." });
      }
    }

    if (isAdminAsset && request.method === "GET") {
      const asset = path.endsWith(".css") ? "admin-console.css" :
        path.endsWith(".js") ? "admin-console.js" : "admin.html";
      let content = await loadAdminAsset(asset);
      if (asset === "admin.html") {
        content = content.replace("</head>", '<script>window.AXHUB_ADMIN_REMOTE=true;</script></head>');
      }
      const type = asset.endsWith(".css") ? "text/css; charset=utf-8" :
        asset.endsWith(".js") ? "text/javascript; charset=utf-8" : "text/html; charset=utf-8";
      return new Response(content, {
        headers: {
          "Content-Type": type,
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "no-referrer",
          "X-Frame-Options": "DENY",
        },
      });
    }

    if (path === "/api/logout" && request.method === "POST") {
      if (!requireSameOrigin(request)) return json(403, { ok: false, error: "같은 사이트에서만 로그아웃할 수 있어요." });
      return json(200, { ok: true }, { "Set-Cookie": sessionCookieHeader("", 0) });
    }
    if (path === "/api/draft" && request.method === "GET") {
      const draft = await getDraft();
      return json(200, { ok: true, edits: draft.edits, updated_at: draft.updatedAt || null });
    }
    if (path === "/api/pages" && request.method === "GET") {
      return json(200, { ok: true, pages: await pageList() });
    }
    if (path === "/api/save" && request.method === "POST") return await handleSave(request);
    if (path === "/api/publish" && request.method === "POST") return await handlePublish(request);
    if (path === "/api/discard" && request.method === "POST") {
      if (!requireSameOrigin(request)) return json(403, { ok: false, error: "같은 사이트에서만 초안을 비울 수 있어요." });
      await blobStore().delete(draftKey);
      return json(200, { ok: true });
    }
    if (isApi) return json(404, { ok: false, error: "요청한 관리 기능을 찾지 못했어요." });
    if (isPreview) return await proxyPage(request, true);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return json(405, { ok: false, error: "이 주소에서는 읽기 요청만 할 수 있어요." }, { Allow: "GET, HEAD" });
    }
    return await proxyPage(request, false);
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    console.error("[axhub-editor]", request.method, path, status, error.message);
    const message = status >= 500 && !error.status
      ? "요청을 처리하지 못했어요. Netlify 함수 설정과 GitHub 앱 권한을 확인해 주세요."
      : error.message;
    return json(status, { ok: false, error: message });
  }
}
