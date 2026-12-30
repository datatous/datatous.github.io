// Runs the real Netlify handler against a local blob server, an in-memory GitHub and a fake public site.
import { generateKeyPairSync, randomBytes } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BlobsServer } from "@netlify/blobs/server";

const reply = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json" },
});

export async function createFixture({ files, site, origin = "https://editor.test" }) {
  const directory = await mkdtemp(join(tmpdir(), "axhub-editor-"));
  const token = randomBytes(16).toString("hex");
  const blobs = new BlobsServer({ directory, token, logger: () => {} });
  const { port } = await blobs.start();
  const blobsUrl = `http://localhost:${port}`;
  const password = randomBytes(16).toString("hex");
  Object.assign(process.env, {
    NETLIFY_BLOBS_CONTEXT: Buffer.from(JSON.stringify({
      edgeURL: blobsUrl, uncachedEdgeURL: blobsUrl, siteID: "test-site", token,
    })).toString("base64"),
    AX_ADMIN_PASSWORD: password,
    AX_SESSION_SECRET: randomBytes(32).toString("hex"),
    GITHUB_APP_ID: "1",
    GITHUB_PRIVATE_KEY: generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey
      .export({ type: "pkcs8", format: "pem" }),
    GITHUB_REPOSITORY: "datatous/datatous.github.io",
    GITHUB_BRANCH: "master",
  });

  const github = {
    head: "commit0",
    commits: new Map([["commit0", { ...files }]]),
    blobs: new Map(),
    trees: new Map(),
    push(changes) {
      const sha = `commit${this.commits.size}`;
      this.commits.set(sha, { ...this.commits.get(this.head), ...changes });
      this.head = sha;
      return sha;
    },
  };

  function githubApi(url, options) {
    const path = decodeURIComponent(url.pathname);
    const body = options.body ? JSON.parse(options.body) : null;
    if (path.endsWith("/installation")) return reply({ id: 1 });
    if (path.endsWith("/access_tokens")) return reply({ token: "installation" });
    if (path.includes("/git/ref/heads/")) return reply({ object: { sha: github.head } });
    if (path.includes("/contents/")) {
      const text = github.commits.get(url.searchParams.get("ref"))?.[path.split("/contents/")[1]];
      return text === undefined ? reply({}, 404)
        : reply({ type: "file", sha: "x", content: Buffer.from(text).toString("base64") });
    }
    if (path.endsWith("/git/blobs")) {
      const sha = `blob${github.blobs.size}`;
      github.blobs.set(sha, Buffer.from(body.content, "base64").toString("utf8"));
      return reply({ sha });
    }
    if (path.endsWith("/git/trees")) {
      const sha = `tree${github.trees.size}`;
      github.trees.set(sha, Object.fromEntries(body.tree.map((item) => [item.path, github.blobs.get(item.sha)])));
      return reply({ sha });
    }
    if (path.endsWith("/git/commits")) return reply({ sha: github.push.call({ ...github, head: body.parents[0] }, github.trees.get(body.tree)) });
    if (path.includes("/git/commits/")) return reply({ tree: { sha: "base" } });
    if (path.includes("/git/refs/heads/")) {
      github.head = body.sha;
      return reply({});
    }
    return reply({}, 500);
  }

  const realFetch = globalThis.fetch;
  const upstream = [];
  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(input instanceof Request ? input.url : input);
    if (url.origin === "https://api.github.com") return githubApi(url, options);
    if (url.hostname === "localhost") return realFetch(input, options);
    upstream.push(url.href);
    return site(url, options, realFetch);
  };

  const { default: handler } = await import("../../netlify/functions/editor.mjs");
  let cookie = "";
  async function call(path, body, headers = {}) {
    return handler(new Request(origin + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { origin, cookie, ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    }));
  }

  return {
    github, upstream, password, call, handler,
    async login() {
      const response = await call("/api/login", { password });
      cookie = response.headers.get("set-cookie").split(";")[0];
      return response;
    },
    async close() {
      globalThis.fetch = realFetch;
      await blobs.stop();
      await rm(directory, { recursive: true, force: true });
    },
  };
}
