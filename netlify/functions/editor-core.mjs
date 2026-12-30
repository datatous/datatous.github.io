const editableRoots = new Set(["_data", "_includes", "_layouts", "_pages", "_posts"]);
const allowedExtensions = new Set([".html", ".htm", ".md", ".markdown", ".yml", ".yaml"]);
const maxTextLength = 20000;
const sourceTextBoundary = /[\s<>*_~#`"']/;

function isStandaloneSourceText(source, start, end) {
  const before = start > 0 ? source[start - 1] : "";
  const after = end < source.length ? source[end] : "";
  return (!before || sourceTextBoundary.test(before)) &&
    (!after || sourceTextBoundary.test(after));
}

function insideYaml(source, path, position) {
  if (/\.ya?ml$/i.test(path)) return true;
  const frontMatter = source.match(/^---\r?\n[\s\S]*?\r?\n---(?=\r?\n|$)/);
  return Boolean(frontMatter && position < frontMatter[0].length);
}

// A published edit goes straight to the site build, so refuse text that would break the source syntax.
function unsafeTextReason(source, path, position, updated) {
  if (/\{\{|\{%|<[a-z!/]/i.test(updated)) return "HTML 태그나 {{ }} 같은 템플릿 문법은 넣을 수 없어요.";
  if (!insideYaml(source, path, position)) return null;
  const before = source.slice(source.lastIndexOf("\n", position - 1) + 1, position);
  const opens = (quote) => before.split(quote).length % 2 === 0;
  if (opens('"')) {
    return /["\\\r\n]/.test(updated) ? '이 자리에는 큰따옴표(")와 역슬래시(\\)를 쓸 수 없어요. “ ” 를 써 주세요.' : null;
  }
  if (opens("'")) {
    return /['\r\n]/.test(updated) ? "이 자리에는 작은따옴표(')를 쓸 수 없어요. ‘ ’ 를 써 주세요." : null;
  }
  const flow = before.includes("{") || before.includes("[");
  const breaksPlainValue = /:\s|:$|\s#|[\r\n]|^[-?:,[\]{}#&*!|>'"%@`]/.test(updated.trim()) ||
    (flow && /[,[\]{}]/.test(updated));
  return breaksPlainValue ? "이 자리에는 콜론(:)이나 #, 맨 앞 특수문자를 쓸 수 없어요. 문구를 조금 바꿔 주세요." : null;
}

export function normalizeSourcePath(value) {
  if (typeof value !== "string") throw new Error("파일 경로가 문자열이 아니에요.");
  const path = value.replaceAll("\\", "/").replace(/^\/+/, "");
  const parts = path.split("/");
  if (!path || parts.some((part) => !part || part === "." || part === ".." || part.startsWith("."))) {
    throw new Error("편집할 수 없는 파일 경로예요.");
  }
  const extension = path.slice(path.lastIndexOf(".")).toLowerCase();
  if (!allowedExtensions.has(extension)) throw new Error("이 파일 형식은 편집할 수 없어요.");
  const allowed = path === "index.html" || editableRoots.has(parts[0]);
  if (!allowed) throw new Error("홈·페이지·글·사이트 구성 요소 파일만 편집할 수 있어요.");
  if (parts[0] === "_posts" && ![".md", ".markdown"].includes(extension)) {
    throw new Error("글 원본은 Markdown 파일만 편집할 수 있어요.");
  }
  return path;
}

export function normalizeEdit(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("수정 항목 형식이 올바르지 않아요.");
  }
  const src = normalizeSourcePath(value.src);
  const {
    original,
    updated,
    occurrence_index: occurrenceIndex,
    occurrence_count: occurrenceCount,
  } = value;
  if (typeof original !== "string" || typeof updated !== "string" || !original.trim()) {
    throw new Error("바꾸기 전·후 문구를 확인해 주세요.");
  }
  if (Math.max(src.length, original.length, updated.length) > maxTextLength) {
    throw new Error("문구가 저장 가능한 길이를 넘었어요.");
  }
  if (
    !Number.isInteger(occurrenceIndex) ||
    occurrenceIndex < 0
  ) {
    throw new Error("문구가 원본 파일에서 몇 번째인지 확인할 수 없어요.");
  }
  if (!Number.isInteger(occurrenceCount) || occurrenceCount < 1) {
    throw new Error("화면에 표시된 문구 개수 정보가 없어요.");
  }
  return {
    src,
    original,
    updated,
    occurrence_index: occurrenceIndex,
    occurrence_count: occurrenceCount,
  };
}

export function mergeDraftEdits(existing, incoming) {
  const edits = existing.map((edit) => ({ ...edit }));
  for (const edit of incoming) {
    const index = edits.findIndex((item) =>
      item.src === edit.src &&
      item.original === edit.original &&
      item.occurrence_index === edit.occurrence_index
    );
    if (edit.original === edit.updated) {
      if (index >= 0) edits.splice(index, 1);
    } else if (index >= 0) {
      edits[index] = edit;
    } else {
      edits.push(edit);
    }
  }
  return edits;
}

export function findAndReplace(
  source,
  original,
  updated,
  occurrenceIndex,
  occurrenceCount,
  validateOccurrenceCount = true
) {
  const candidates = [...new Set([original, original.trim()].filter(Boolean))];
  for (const candidate of candidates) {
    const positions = [];
    let from = 0;
    while (true) {
      const position = source.indexOf(candidate, from);
      if (position < 0) break;
      const end = position + candidate.length;
      if (isStandaloneSourceText(source, position, end)) {
        positions.push(position);
        from = end;
      } else {
        from = position + 1;
      }
    }
    if (!positions.length) continue;
    if (validateOccurrenceCount && positions.length !== occurrenceCount) {
      return {
        ok: false,
        message: `화면의 문구는 ${occurrenceCount}개지만 원본에는 ${positions.length}개 있어요. 안전을 위해 저장을 멈췄어요.`,
      };
    }
    if (occurrenceIndex >= positions.length) {
      return { ok: false, message: `원본 파일의 ${occurrenceIndex + 1}번째 위치를 찾지 못했어요.` };
    }
    const position = positions[occurrenceIndex];
    const leading = candidate.match(/^\s*/)?.[0] ?? "";
    const trailing = candidate.match(/\s*$/)?.[0] ?? "";
    const replacement = `${leading}${updated.trim()}${trailing}`;
    return {
      ok: true,
      position,
      source: source.slice(0, position) + replacement + source.slice(position + candidate.length),
    };
  }
  return { ok: false, message: "원본 문구를 찾지 못했어요. 문구가 바뀌었거나 인라인 서식이 있을 수 있어요." };
}

export function applyEditsToSource(source, edits) {
  let result = source;
  const outcomes = new Array(edits.length);
  const validatedGroups = new Set();
  const invalidGroups = new Map();
  const order = edits
    .map((edit, index) => ({ edit, index }))
    .sort((a, b) =>
      a.edit.original.localeCompare(b.edit.original) ||
      b.edit.occurrence_index - a.edit.occurrence_index ||
      a.index - b.index
    );

  for (const { edit, index } of order) {
    const group = `${edit.src}\u0000${edit.original}`;
    if (invalidGroups.has(group)) {
      outcomes[index] = { ok: false, message: invalidGroups.get(group) };
      continue;
    }
    const replaced = findAndReplace(
      result,
      edit.original,
      edit.updated,
      edit.occurrence_index,
      edit.occurrence_count,
      !validatedGroups.has(group)
    );
    const unsafe = replaced.ok && unsafeTextReason(result, edit.src, replaced.position, edit.updated);
    if (unsafe) {
      outcomes[index] = { ok: false, message: unsafe };
    } else if (replaced.ok) {
      result = replaced.source;
      outcomes[index] = { ok: true, message: "원본 위치를 확인했어요." };
      validatedGroups.add(group);
    } else {
      outcomes[index] = replaced;
      if (replaced.message.startsWith("화면의 문구는 ")) invalidGroups.set(group, replaced.message);
    }
  }
  return { source: result, results: outcomes };
}
