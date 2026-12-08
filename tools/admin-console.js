const pageNav = document.querySelector(".page-nav");
const pageSearch = document.querySelector("#page-search");
const frame = document.querySelector("#site-preview");
const frameWrap = document.querySelector("#frame-wrap");
const placeholder = document.querySelector("#preview-placeholder");
const placeholderTitle = document.querySelector("#placeholder-title");
const placeholderCopy = document.querySelector("#placeholder-copy");
const setupHelp = document.querySelector("#setup-help");
const previewStatus = document.querySelector("#preview-status");
const saveServerStatus = document.querySelector("#save-server-status");
const openPreview = document.querySelector("#open-preview");
const publishButton = document.querySelector("#publish-draft");
const discardButton = document.querySelector("#discard-draft");
const draftCountLabel = document.querySelector("#draft-count");
const remote = window.AXHUB_ADMIN_REMOTE === true || window.location.pathname.startsWith("/admin");
const previewBase = new URL(window.location.href);

if (!remote) {
  previewBase.port = "4000";
  previewBase.pathname = "/";
}
previewBase.search = "";
previewBase.hash = "";

const previewOrigin = previewBase.origin;
const saveHealthUrl = remote
  ? new URL("/api/health", window.location.origin)
  : new URL("/health", window.location.origin);
const knownTitles = new Map(
  Array.from(document.querySelectorAll("[data-page]"), (button) => [button.dataset.page, button.dataset.title])
);
let activePage = "/";
let pageButtons = [];
let checkSequence = 0;
let loadTimeout;

if (!remote) {
  publishButton.hidden = true;
  discardButton.hidden = true;
  document.querySelector("#logout").hidden = true;
  document.querySelector(".sidebar-note").innerHTML =
    '<span class="local-icon" aria-hidden="true">●</span><p><strong>내 PC에서만 편집</strong><br>저장해도 공개 사이트는 바뀌지 않아요.</p>';
  document.querySelector(".section-kicker").textContent = "LOCAL SAVE";
  document.querySelector(".save-note h2").textContent = "저장과 공개는 따로예요";
  document.querySelector(".save-note > p:last-child").textContent =
    "저장은 이 PC의 원본 파일에만 반영돼요. 검토가 끝난 뒤 GitHub에 올려야 방문자 화면이 바뀝니다.";
}

function setConnectionStatus(element, state, message) {
  element.dataset.state = state;
  element.textContent = message;
}

function makePreviewUrl() {
  const path = remote
    ? `/preview${activePage === "/" ? "/" : activePage}`
    : activePage;
  const page = new URL(path, previewOrigin);
  page.searchParams.set("admin", "1");
  return page;
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    cache: "no-store",
    ...options,
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || `요청에 실패했어요 (${response.status}).`);
  return body;
}

async function isReachable(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(url, {
      credentials: remote ? "same-origin" : "omit",
      cache: "no-store",
      signal: controller.signal,
      mode: remote ? "same-origin" : "no-cors",
    });
    return remote ? response.ok : true;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

function renderPageButtons(pages) {
  pageNav.replaceChildren();
  pageButtons = pages.map((page, index) => {
    const button = document.createElement("button");
    const knownTitle = knownTitles.get(page.path);
    button.type = "button";
    button.dataset.page = page.path;
    button.dataset.title = knownTitle || page.title;
    button.setAttribute("aria-current", page.path === activePage ? "page" : "false");
    const mark = document.createElement("span");
    mark.className = "nav-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = page.path === "/" ? "H" : String(index).padStart(2, "0");
    button.append(mark, document.createTextNode(button.dataset.title));
    button.addEventListener("click", () => selectPage(page.path));
    pageNav.append(button);
    return button;
  });
  filterPages();
}

function filterPages() {
  const query = pageSearch.value.trim().toLocaleLowerCase();
  pageButtons.forEach((button) => {
    const matches = !query ||
      button.dataset.title.toLocaleLowerCase().includes(query) ||
      button.dataset.page.toLocaleLowerCase().includes(query);
    button.hidden = !matches;
  });
}

async function loadPages() {
  if (!remote) return;
  try {
    const result = await requestJson("/api/pages");
    if (!Array.isArray(result.pages) || !result.pages.length) throw new Error("페이지 목록이 비어 있어요.");
    renderPageButtons(result.pages);
  } catch (error) {
    setConnectionStatus(saveServerStatus, "offline", "페이지 목록을 불러오지 못했어요");
    placeholderCopy.textContent = `${error.message} 기본 페이지는 선택할 수 있어요.`;
  }
}

function setDraftCount(count) {
  const value = Number.isInteger(count) && count > 0 ? count : 0;
  draftCountLabel.textContent = value;
  publishButton.disabled = value === 0;
  discardButton.disabled = value === 0;
}

async function refreshDraftCount() {
  if (!remote) return;
  try {
    const draft = await requestJson("/api/draft");
    setDraftCount(Array.isArray(draft.edits) ? draft.edits.length : 0);
  } catch (error) {
    setConnectionStatus(saveServerStatus, "offline", error.message);
  }
}

function selectPage(path) {
  activePage = path;
  pageButtons.forEach((button) => {
    if (button.dataset.page === path) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  refreshPreview();
}

async function refreshPreview() {
  const sequence = ++checkSequence;
  const previewUrl = makePreviewUrl();
  const selected = pageButtons.find((button) => button.dataset.page === activePage);
  const title = selected ? selected.dataset.title : "홈";
  const probeUrl = remote ? new URL("/preview/", window.location.origin) : new URL("/", previewOrigin);

  clearTimeout(loadTimeout);
  frame.onload = null;
  frame.onerror = null;
  document.querySelector("#current-page-label").textContent = title;
  document.querySelector("#page-title").textContent = title;
  setConnectionStatus(previewStatus, "checking", "미리보기 확인 중");
  if (!remote) setConnectionStatus(saveServerStatus, "checking", "저장 서버 확인 중");
  openPreview.removeAttribute("href");
  openPreview.setAttribute("aria-disabled", "true");
  frame.hidden = true;
  frame.removeAttribute("src");
  placeholder.hidden = false;
  placeholderTitle.textContent = "미리보기 화면을 불러오는 중이에요";
  placeholderCopy.textContent = "사이트 화면을 확인하고 있어요.";
  setupHelp.open = false;

  const [previewReady, saveInfo] = await Promise.all([
    isReachable(probeUrl.href),
    remote
      ? requestJson(saveHealthUrl.href).catch(() => null)
      : isReachable(saveHealthUrl.href).then((ok) => ({ ok, configured: ok })),
  ]);
  if (sequence !== checkSequence) return;

  setConnectionStatus(
    saveServerStatus,
    saveInfo?.ok && saveInfo.configured ? "connected" : "offline",
    saveInfo?.ok && saveInfo.configured
      ? (remote ? "비공개 초안 서버 연결됨" : "로컬 저장 서버 연결됨")
      : remote && saveInfo?.ok
        ? "관리자 인증 설정이 필요해요"
        : "저장 서버에 연결되지 않았어요"
  );

  if (!previewReady) {
    setConnectionStatus(previewStatus, "offline", "미리보기를 열지 못했어요");
    placeholderTitle.textContent = remote ? "사이트 미리보기를 불러오지 못했어요" : "Jekyll 미리보기가 실행되지 않았어요";
    placeholderCopy.textContent = remote
      ? "로그인이 유효한지, 공개 사이트가 열리는지 확인해 주세요."
      : "사이트 폴더에서 미리보기 명령을 실행한 뒤 다시 확인해 주세요.";
    setupHelp.open = true;
    return;
  }

  setConnectionStatus(previewStatus, "checking", "미리보기 여는 중");
  frame.hidden = false;
  placeholderTitle.textContent = "사이트 화면을 불러오는 중이에요";
  placeholderCopy.textContent = "화면이 나타날 때까지 잠시 기다려 주세요.";
  frame.onload = () => {
    if (sequence !== checkSequence) return;
    clearTimeout(loadTimeout);
    setConnectionStatus(previewStatus, "connected", "미리보기 연결됨");
    placeholder.hidden = true;
  };
  frame.onerror = () => {
    if (sequence !== checkSequence) return;
    clearTimeout(loadTimeout);
    setConnectionStatus(previewStatus, "offline", "미리보기 화면을 열지 못했어요");
    placeholderTitle.textContent = "미리보기 화면을 열지 못했어요";
    placeholderCopy.textContent = "페이지 주소를 다시 선택해 주세요.";
    setupHelp.open = true;
  };
  loadTimeout = setTimeout(() => {
    if (sequence !== checkSequence) return;
    setConnectionStatus(previewStatus, "offline", "미리보기 응답이 늦어요");
    placeholder.hidden = false;
    placeholderTitle.textContent = "미리보기가 아직 열리지 않았어요";
    placeholderCopy.textContent = "서버가 응답하는지 확인하거나 다시 열어 주세요.";
    setupHelp.open = true;
  }, 15000);
  frame.src = previewUrl.href;
  openPreview.href = previewUrl.href;
  openPreview.removeAttribute("aria-disabled");
}

async function publishDraft() {
  if (!remote || publishButton.disabled) return;
  const confirmed = window.confirm(
    "비공개 초안을 datatous/datatous.github.io의 master에 커밋하고 공개 배포를 시작할까요?"
  );
  if (!confirmed) return;
  publishButton.disabled = true;
  setConnectionStatus(saveServerStatus, "checking", "공개 배포 중");
  try {
    const result = await requestJson("/api/publish", { method: "POST" });
    setDraftCount(0);
    setConnectionStatus(saveServerStatus, "connected", "master 반영됨 · Pages 배포 시작");
    await refreshPreview();
    window.alert(`${result.message}\n커밋: ${result.commit}`);
  } catch (error) {
    setConnectionStatus(saveServerStatus, "offline", error.message);
    await refreshDraftCount();
  }
}

async function discardDraft() {
  if (!remote || discardButton.disabled) return;
  if (!window.confirm("저장한 비공개 초안을 모두 지울까요? 공개 사이트는 바뀌지 않아요.")) return;
  discardButton.disabled = true;
  try {
    await requestJson("/api/discard", { method: "POST" });
    setDraftCount(0);
    setConnectionStatus(saveServerStatus, "connected", "비공개 초안을 비웠어요");
    frame.contentWindow?.location.reload();
  } catch (error) {
    setConnectionStatus(saveServerStatus, "offline", error.message);
    await refreshDraftCount();
  }
}

async function logout() {
  if (!remote) return;
  try {
    await requestJson("/api/logout", { method: "POST" });
  } finally {
    window.location.assign("/admin");
  }
}

document.querySelector("#refresh-preview").addEventListener("click", refreshPreview);
pageSearch.addEventListener("input", filterPages);
publishButton.addEventListener("click", publishDraft);
discardButton.addEventListener("click", discardDraft);
document.querySelector("#logout").addEventListener("click", logout);

for (const button of document.querySelectorAll("[data-viewport]")) {
  button.addEventListener("click", () => {
    frameWrap.dataset.viewport = button.dataset.viewport;
    for (const option of document.querySelectorAll("[data-viewport]")) {
      option.setAttribute("aria-pressed", String(option === button));
    }
  });
}

window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin || event.data?.type !== "axhub-draft-updated") return;
  setDraftCount(event.data.count);
  setConnectionStatus(saveServerStatus, "connected", "비공개 초안 저장됨");
});

renderPageButtons(
  Array.from(pageNav.querySelectorAll("[data-page]"), (button) => ({
    path: button.dataset.page,
    title: button.dataset.title,
  }))
);
if (remote) {
  Promise.all([loadPages(), refreshDraftCount()]).finally(refreshPreview);
} else {
  refreshPreview();
}
