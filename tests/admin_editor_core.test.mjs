import test from "node:test";
import assert from "node:assert/strict";
import {
  applyEditsToSource,
  mergeDraftEdits,
  normalizeEdit,
  normalizeSourcePath,
} from "../netlify/functions/editor-core.mjs";

test("allows content pages and shared site components, but rejects unsafe paths", () => {
  assert.equal(normalizeSourcePath("_includes/hub-header.html"), "_includes/hub-header.html");
  assert.equal(normalizeSourcePath("_data/navigation.yml"), "_data/navigation.yml");
  assert.equal(normalizeSourcePath("index.html"), "index.html");
  assert.throws(() => normalizeSourcePath("../_config.yml"));
  assert.throws(() => normalizeSourcePath("_config.yml"));
  assert.throws(() => normalizeSourcePath("_posts/entry.html"));
});

test("updates a requested duplicate and preserves reverse-order positions", () => {
  const edits = [
    normalizeEdit({ src: "_posts/entry.md", original: "repeat", updated: "first", occurrence_index: 0, occurrence_count: 2 }),
    normalizeEdit({ src: "_posts/entry.md", original: "repeat", updated: "second", occurrence_index: 1, occurrence_count: 2 }),
  ];
  const result = applyEditsToSource("repeat one; repeat two", edits);
  assert.deepEqual(result.results.map((item) => item.ok), [true, true]);
  assert.equal(result.source, "first one; second two");
});

test("rejects a screen-to-source duplicate-count mismatch", () => {
  const edit = normalizeEdit({
    src: "_posts/entry.md",
    original: "repeat",
    updated: "changed",
    occurrence_index: 0,
    occurrence_count: 1,
  });
  const result = applyEditsToSource("repeat one; repeat two", [edit]);
  assert.equal(result.results[0].ok, false);
  assert.match(result.results[0].message, /원본에는 2개/);
  assert.equal(result.source, "repeat one; repeat two");
});

test("does not count a phrase embedded in a longer source text as a duplicate", () => {
  const edit = normalizeEdit({
    src: "_posts/entry.md",
    original: "다 맡길 수 있어도, 이건 내가 한다",
    updated: "바꾼 제목",
    occurrence_index: 0,
    occurrence_count: 1,
  });
  const source = '<div>다 맡길 수 있어도, 이건 내가 한다</div><div>다 맡길 수 있어도, 이건 내가 한다. 🌿</div>';
  const result = applyEditsToSource(source, [edit]);
  assert.equal(result.results[0].ok, true);
  assert.equal(
    result.source,
    '<div>바꾼 제목</div><div>다 맡길 수 있어도, 이건 내가 한다. 🌿</div>',
  );
});

test("applies duplicate edits when replacement text contains the original", () => {
  const edits = [
    normalizeEdit({ src: "_posts/entry.md", original: "repeat", updated: "repeat-a", occurrence_index: 0, occurrence_count: 2 }),
    normalizeEdit({ src: "_posts/entry.md", original: "repeat", updated: "repeat-b", occurrence_index: 1, occurrence_count: 2 }),
  ];
  assert.equal(applyEditsToSource("repeat one; repeat two", edits).source, "repeat-a one; repeat-b two");
});

test("draft saves replace an existing target and remove reverted edits", () => {
  const first = normalizeEdit({ src: "_pages/about.md", original: "Before", updated: "Draft 1", occurrence_index: 0, occurrence_count: 1 });
  const revised = normalizeEdit({ src: "_pages/about.md", original: "Before", updated: "Draft 2", occurrence_index: 0, occurrence_count: 1 });
  const reverted = normalizeEdit({ src: "_pages/about.md", original: "Before", updated: "Before", occurrence_index: 0, occurrence_count: 1 });
  assert.deepEqual(mergeDraftEdits([], [first, revised]), [revised]);
  assert.deepEqual(mergeDraftEdits([revised], [reverted]), []);
});
