// Integration test: starts the production build and checks the served pages.
import { spawn } from "node:child_process";
import { after, before, test } from "node:test";
import assert from "node:assert/strict";

const PORT = 3987;
const SITE = "https://mehulparekh.vercel.app";
let server;

const get = (path) => fetch(`http://localhost:${PORT}${path}`);
const html = async (path) => {
  const res = await get(path);
  assert.equal(res.status, 200, path);
  return res.text();
};
const attr = (page, pattern) => page.match(pattern)?.[1];

before(async () => {
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", PORT]);
  for (let i = 0; i < 60; i++) {
    if (await get("/").then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("server did not start");
});
after(() => server.kill());

for (const path of ["/", "/projects", "/blog"]) {
  test(`${path} points search engines to itself and has one h1`, async () => {
    const page = await html(path);
    const url = new URL(path, SITE).href;
    assert.equal(attr(page, /rel="canonical" href="([^"]+)"/), url);
    assert.equal(attr(page, /property="og:url" content="([^"]+)"/), url);
    assert.equal(page.match(/<h1/g)?.length, 1);
  });
}

test("every project repo link has an accessible name", async () => {
  const links = (await html("/projects")).match(/<a [^>]*github\.com\/Mehulparekh144\/[^>]*>/g);
  assert.ok(links.length > 0);
  for (const link of links) assert.match(link, /aria-label="[^"]+ on GitHub"/);
});

for (const path of ["/nope", "/blog/nope"]) {
  test(`${path} returns a 404 page with a way back`, async () => {
    const res = await get(path);
    assert.equal(res.status, 404);
    const page = await res.text();
    assert.match(page, /<h1[^>]*>Page not found<\/h1>/);
    assert.match(page, /<title>[^<]*not found \| Mehul Parekh<\/title>/);
    assert.match(page, /<a [^>]*href="\/"[^>]*>[^<]*\/\/home/);
    assert.match(page, /name="robots" content="noindex"/);
  });
}

test("/favicon.ico is served", async () => {
  const res = await get("/favicon.ico");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /^image\//);
});

test("experience bullets render **text** as bold", async () => {
  const page = (await html("/")).replace(/<script[\s\S]*?<\/script>/g, "");
  assert.match(page, /<strong[^>]*>two production iOS features<\/strong>/);
  assert.ok(!page.includes("**"));
});
