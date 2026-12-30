import test, { after, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createFixture } from "./helpers/editor-fixture.mjs";

const about = "_pages/about.md";
const post = "_posts/2026-01-01-entry.md";
const sitemap = "<loc>https://datatous.github.io/posts/entry/</loc><loc>https://datatous.github.io/</loc>" +
  "<loc>https://datatous.github.io/assets/files/a.pdf</loc><loc>https://datatous.github.io/page2/</loc>";
let app;

before(async () => {
  app = await createFixture({
    files: { [about]: "Hello\n\nWorld\n", [post]: '---\ntitle: "First"\nsubtitle: Plain\n---\n\nBody\n' },
    site: (url) => {
      if (url.pathname === "/sitemap.xml") return new Response(sitemap);
      if (url.pathname === "/search/index.json") {
        return new Response(JSON.stringify([{ url: "/posts/entry/", title: "First" }]));
      }
      return new Response("<html><head></head><body>page</body></html>", { headers: { "content-type": "text/html" } });
    },
  });
});
after(() => app.close());
beforeEach(async () => {
  await app.login();
  await app.call("/api/discard", {});
});

const edit = (src, original, updated) => ({ src, original, updated, occurrence_index: 0, occurrence_count: 1 });
const save = async (...edits) => {
  const response = await app.call("/api/save", { edits });
  return { status: response.status, body: await response.json() };
};
const draft = async () => (await app.call("/api/draft")).json();
const publish = async (updatedAt) => {
  const response = await app.call("/api/publish", { updated_at: updatedAt });
  return { status: response.status, body: await response.json() };
};
const published = (path) => app.github.commits.get(app.github.head)[path];

test("password gate: every admin route needs a session", async () => {
  const anonymous = { cookie: "" };
  for (const path of ["/api/draft", "/api/pages", "/preview/"]) {
    assert.equal((await app.call(path, undefined, anonymous)).status, 401, path);
  }
  for (const path of ["/api/save", "/api/publish", "/api/discard"]) {
    assert.equal((await app.call(path, {}, anonymous)).status, 401, path);
    assert.equal((await app.call(path, {}, { origin: "https://evil.test" })).status, 403, path);
  }
  assert.equal((await app.call("/api/login", { password: "wrong" })).status, 401);
  assert.match(await (await app.call("/admin", undefined, anonymous)).text(), /관리자 로그인/);
  assert.match(await (await app.call("/admin")).text(), /id="publish-dialog"/);
});

test("saving keeps a private draft and only publishing changes the branch", async () => {
  const head = app.github.head;
  assert.equal((await save(edit(about, "Hello", "Hi"))).body.ok, true);
  const saved = await draft();
  assert.equal(saved.edits.length, 1);
  assert.equal(app.github.head, head);

  assert.equal((await publish("an older view")).status, 409);
  assert.equal(app.github.head, head);

  const result = await publish(saved.updated_at);
  assert.equal(result.status, 200);
  assert.match(result.body.commit_url, /\/commit\/commit\d+$/);
  assert.equal(published(about), "Hi\n\nWorld\n");
  assert.equal((await draft()).edits.length, 0);
  app.github.push({ [about]: "Hello\n\nWorld\n" });
});

test("reverting a saved phrase removes it from the draft", async () => {
  await save(edit(about, "Hello", "Hi"), edit(about, "World", "Earth"));
  await save(edit(about, "Hello", "Hello"));
  assert.deepEqual((await draft()).edits.map((item) => item.original), ["World"]);
});

test("an unrelated commit does not block a draft", async () => {
  await save(edit(about, "Hello", "Hi"));
  app.github.push({ "_posts/2026-01-02-new.md": "new" });
  assert.equal((await save(edit(about, "World", "Earth"))).body.ok, true);
  app.github.push({ "_posts/2026-01-03-new.md": "new" });
  assert.equal((await publish((await draft()).updated_at)).status, 200);
  assert.equal(published(about), "Hi\n\nEarth\n");
  assert.equal(published("_posts/2026-01-03-new.md"), "new");
  app.github.push({ [about]: "Hello\n\nWorld\n" });
});

test("a changed source blocks publishing, keeps the draft and can be cleaned up", async () => {
  await save(edit(about, "Hello", "Hi"));
  app.github.push({ [about]: "Hello\n\nWorld\n\nMore\n" });
  const blocked = await publish((await draft()).updated_at);
  assert.equal(blocked.status, 409);
  assert.match(blocked.body.error, /_pages\/about\.md/);
  assert.equal((await save(edit(post, "Body", "Text"))).status, 409);
  assert.equal((await draft()).edits.length, 1);
  await save(edit(about, "Hello", "Hello"));
  assert.equal((await save(edit(about, "Hello", "Hi"))).body.ok, true);
});

test("text that would break the site build is refused", async () => {
  for (const [original, updated] of [
    ["First", 'A "quoted" title'], ["Plain", "key: value"], ["Body", "{{ site.title }}"], ["Body", "<script>"],
  ]) {
    assert.equal((await save(edit(post, original, updated))).body.ok, false, updated);
  }
  assert.equal((await draft()).edits.length, 0);
  assert.equal((await save(edit(post, "First", "A: “quoted” title"), edit(post, "Body", 'Say "hi": ok'))).body.ok, true);
});

test("the proxy never leaves the public site and page titles are readable", async () => {
  app.upstream.length = 0;
  await app.call("/preview//evil.test/");
  await app.call("//evil.test/");
  assert.ok(app.upstream.length === 2 && app.upstream.every((url) => url.startsWith("https://datatous.github.io/")));
  const { pages } = await (await app.call("/api/pages")).json();
  assert.deepEqual(pages, [{ path: "/", title: "홈" }, { path: "/posts/entry/", title: "First" }]);
});
