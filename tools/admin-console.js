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
const saveButton = document.querySelector("#save-draft");
const resetButton = document.querySelector("#reset-pending");
const publishDialog = document.querySelector("#publish-dialog");
const notice = document.querySelector("#notice");
const noticeLink = document.querySelector("#notice-link");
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
let pendingEdits = [];
let draft = { edits: [], updated_at: null };
let editMode = true;
let saving = false;
let publishing = false;

for (const element of document.querySelectorAll("[data-remote-only]")) element.hidden = !remote;
for (const element of document.querySelectorAll("[data-local-only]")) element.hidden = remote;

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
  if (!response.ok) {
    throw Object.assign(new Error(body.error || `요청에 실패했어요 (${response.status}).`), { status: response.status });
  }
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

function showNotice(message, kind = "info", link = null) {
  notice.dataset.kind = kind;
  document.querySelector("#notice-text").textContent = message;
  noticeLink.hidden = !link;
  if (link) {
    noticeLink.href = link.href;
    noticeLink.textContent = link.label;
  }
  notice.hidden = false;
}

// Logging in again in another tab keeps the unsaved edits in this one.
function showError(message, status) {
  if (status === 401) {
    showNotice("로그인이 만료됐어요. 새 탭에서 로그인한 뒤 이 화면에서 다시 시도해 주세요. 고친 내용은 그대로 있어요.", "error",
      { href: "/admin", label: "새 탭에서 로그인" });
  } else {
    showNotice(message, "error");
  }
}

function sourceLabel(src) {
  const exact = {
    "index.html": "홈",
    "_data/navigation.yml": "주 메뉴 · 모든 페이지",
    "_data/apps.yml": "앱 소개",
    "_includes/hub-header.html": "헤더 · 모든 페이지",
    "_includes/hub-footer.html": "푸터 · 모든 페이지",
    "_layouts/home_landing.html": "홈 화면 구성",
  };
  if (exact[src]) return exact[src];
  if (src.startsWith("_posts/")) return "글";
  if (src.startsWith("_pages/")) return "페이지";
  return "공통 영역 · 여러 페이지";
}

function renderChanges(list, edits, onRemove) {
  list.replaceChildren(...edits.map((edit) => {
    const item = document.createElement("li");
    const add = (tag, className, text) => {
      const element = document.createElement(tag);
      element.className = className;
      element.textContent = text;
      item.append(element);
      return element;
    };
    add("span", "change-source", sourceLabel(edit.src)).title = edit.src;
    add("del", "change-old", edit.original);
    add("ins", "change-new", edit.updated || "(문구 삭제)");
    if (edit.error) add("p", "change-error", edit.error);
    if (onRemove) {
      const button = add("button", "text-button", "빼기");
      button.type = "button";
      button.setAttribute("aria-label", `초안에서 빼기: ${edit.updated || edit.original}`);
      button.addEventListener("click", () => onRemove(edit, button));
    }
    return item;
  }));
}

function renderChangesPanel() {
  renderChanges(document.querySelector("#pending-list"), pendingEdits);
  renderChanges(document.querySelector("#draft-list"), draft.edits, removeDraftEdit);
  document.querySelector("#pending-count").textContent = pendingEdits.length;
  document.querySelector("#draft-count").textContent = draft.edits.length;
  document.querySelector("#pending-empty").hidden = pendingEdits.length > 0;
  document.querySelector("#draft-empty").hidden = draft.edits.length > 0;
  const time = document.querySelector("#draft-time");
  time.hidden = !draft.updated_at;
  if (draft.updated_at) {
    time.textContent = `${new Date(draft.updated_at).toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" })} 저장`;
  }
  saveButton.disabled = saving || publishing || !pendingEdits.length;
  resetButton.disabled = saving || !pendingEdits.length;
  publishButton.disabled = saving || publishing || !draft.edits.length;
  discardButton.disabled = saving || publishing || !draft.edits.length;
}

async function refreshDraft() {
  if (!remote) return false;
  try {
    const result = await requestJson("/api/draft");
    draft = { edits: Array.isArray(result.edits) ? result.edits : [], updated_at: result.updated_at };
    return true;
  } catch (error) {
    showError(error.message, error.status);
    return false;
  } finally {
    renderChangesPanel();
  }
}

function commandFrame(command, detail = {}) {
  frame.contentWindow?.postMessage({ type: "axhub-command", command, ...detail }, window.location.origin);
}

function confirmLeaving() {
  return !pendingEdits.length ||
    window.confirm(`저장하지 않은 수정 ${pendingEdits.length}건이 사라져요. 계속할까요?`);
}

function selectPage(path) {
  if (!confirmLeaving()) return;
  notice.hidden = true;
  activePage = path;
  pageButtons.forEach((button) => {
    if (button.dataset.page === path) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  refreshPreview();
}

async function refreshPreview() {
  const sequence = ++checkSequence;
  pendingEdits = [];
  saving = false;
  renderChangesPanel();
  const previewUrl = makePreviewUrl();
  const selected = pageButtons.find((button) => button.dataset.page === activePage);
  const title = selected ? selected.dataset.title : activePage;
  const probeUrl = remote ? new URL("/preview/", window.location.origin) : new URL("/", previewOrigin);

  clearTimeout(loadTimeout);
  frame.onload = null;
  frame.onerror = null;
  document.querySelector("#current-page-label").textContent = title;
  document.querySelector("#page-title").textContent = title;
  document.querySelector("#page-description").textContent = /^\/wiki\/./.test(activePage)
    ? "위키 본문은 자동 동기화라 여기서 고칠 수 없어요. 원본 위키에서 고쳐 주세요."
    : "미리보기에서 문장을 클릭해 고쳐요.";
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

function savePending() {
  if (saveButton.disabled) return;
  saving = true;
  notice.hidden = true;
  renderChangesPanel();
  commandFrame("save");
}

async function removeDraftEdit(edit, button) {
  button.disabled = true;
  try {
    await requestJson("/api/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ edits: [{ ...edit, updated: edit.original }] }),
    });
    commandFrame("drop", { edit });
    await refreshDraft();
  } catch (error) {
    showError(error.message, error.status);
    button.disabled = false;
  }
}

async function openPublishDialog() {
  // Show what the server will publish, not what this tab last saw.
  if (!(await refreshDraft()) || !draft.edits.length) return;
  renderChanges(document.querySelector("#publish-list"), draft.edits);
  const unsaved = document.querySelector("#publish-unsaved");
  unsaved.hidden = !pendingEdits.length;
  unsaved.textContent = `저장하지 않은 수정 ${pendingEdits.length}건은 배포에 포함되지 않아요.`;
  document.querySelector("#publish-confirm").textContent = `${draft.edits.length}건 배포하기`;
  publishDialog.returnValue = "cancel";
  publishDialog.showModal();
}

async function publishDraft() {
  publishing = true;
  renderChangesPanel();
  showNotice("배포하는 중이에요.");
  try {
    const result = await requestJson("/api/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updated_at: draft.updated_at }),
    });
    showNotice("master에 반영했어요. 공개 사이트에 보이기까지 몇 분 걸려요. 그동안 미리보기에는 이전 문구가 나올 수 있어요.", "success",
      { href: result.commit_url, label: "커밋 보기" });
  } catch (error) {
    showError(error.message, error.status);
  } finally {
    publishing = false;
    await refreshDraft();
  }
}

async function discardDraft() {
  if (discardButton.disabled) return;
  if (!window.confirm("저장한 비공개 초안을 모두 지울까요? 공개 사이트는 바뀌지 않아요.")) return;
  const removed = draft.edits;
  try {
    await requestJson("/api/discard", { method: "POST" });
    removed.forEach((edit) => commandFrame("drop", { edit }));
    showNotice("비공개 초안을 비웠어요.");
    await refreshDraft();
  } catch (error) {
    showError(error.message, error.status);
  }
}

function setEditMode(on) {
  editMode = on;
  for (const button of document.querySelectorAll("[data-mode]")) {
    button.setAttribute("aria-pressed", String((button.dataset.mode === "edit") === on));
  }
  commandFrame("edit-mode", { on });
}

async function logout() {
  if (!remote || !confirmLeaving()) return;
  pendingEdits = [];
  try {
    await requestJson("/api/logout", { method: "POST" });
  } finally {
    window.location.assign("/admin");
  }
}

document.querySelector("#refresh-preview").addEventListener("click", () => {
  if (confirmLeaving()) refreshPreview();
});
pageSearch.addEventListener("input", filterPages);
saveButton.addEventListener("click", savePending);
resetButton.addEventListener("click", () => {
  notice.hidden = true;
  commandFrame("reset");
});
publishButton.addEventListener("click", openPublishDialog);
publishDialog.addEventListener("close", () => {
  if (publishDialog.returnValue === "publish") publishDraft();
});
document.querySelector("#notice-close").addEventListener("click", () => { notice.hidden = true; });
for (const button of document.querySelectorAll("[data-mode]")) {
  button.addEventListener("click", () => setEditMode(button.dataset.mode === "edit"));
}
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
  if (!remote || event.origin !== window.location.origin || event.source !== frame.contentWindow) return;
  const data = event.data || {};
  if (data.type === "axhub-ready") {
    commandFrame("edit-mode", { on: editMode });
    if (data.error) showError(data.error);
  } else if (data.type === "axhub-pending" && Array.isArray(data.edits)) {
    pendingEdits = data.edits;
    renderChangesPanel();
  } else if (data.type === "axhub-saved") {
    saving = false;
    if (data.failed) {
      showNotice(`${data.saved}건은 저장했고 ${data.failed}건은 저장하지 못했어요. ‘저장 전 수정’에서 이유를 확인해 주세요.`, "error");
    } else {
      showNotice(`${data.saved}건을 비공개 초안에 저장했어요. 배포 전까지 공개되지 않아요.`, "success");
    }
    refreshDraft();
  } else if (data.type === "axhub-save-failed") {
    saving = false;
    renderChangesPanel();
    showError(data.error, data.status);
  } else if (data.type === "axhub-navigate" && typeof data.path === "string") {
    selectPage(data.path);
  }
});

window.addEventListener("beforeunload", (event) => {
  if (!pendingEdits.length) return;
  event.preventDefault();
  event.returnValue = "";
});

renderPageButtons(
  Array.from(pageNav.querySelectorAll("[data-page]"), (button) => ({
    path: button.dataset.page,
    title: button.dataset.title,
  }))
);
if (remote) {
  Promise.all([loadPages(), refreshDraft()]).finally(refreshPreview);
} else {
  refreshPreview();
}
