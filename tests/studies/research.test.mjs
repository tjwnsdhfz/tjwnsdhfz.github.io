import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../../out/", import.meta.url);
const read = (name) => readFileSync(new URL(name, root));
const page = (name) => read(name).toString("utf8");
const projects = ["01_SHIFT04", "02_DatumGuard", "03_SiteRanker", "04_ContextBIM"];

test("four research routes are reachable from the static portfolio", () => {
  const html = page("index.html");
  assert.ok(html.includes('href="#research"'));
  const section = html.match(/<section id="research"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section, "Research must be present before hydration");
  for (const id of projects) {
    const path = "research/" + id + "/index.html";
    assert.ok(section.includes('href="' + path + '"'), path);
    assert.match(page(path), /research\/nav\.js/);
    assert.ok(page("sitemap.xml").includes("/research/" + id + "/"));
  }
  for (const file of ["연구도판.pdf", "검토표.pdf", "research/개별그림.pdf", "experience/경험카드.pdf", "archive/배치연구_원도판.pdf"]) {
    assert.equal(read("research/" + file).subarray(0, 5).toString(), "%PDF-");
  }
});

test("public research links resolve and source rows match their files", () => {
  const research = new URL("research/", root);
  for (const sub of ["", ...projects.map(s=>s + "/"), "archive/", "experience/"]) {
    const path = "research/" + sub + "index.html";
    for (const [, url] of page(path).matchAll(/\s(?:src|href)="([^"]+)"/g)) {
      if (/^(?:https?:|mailto:|data:|#)/.test(url)) continue;
      const file = new URL(url, new URL(path, root));
      file.hash = "";
      file.search = "";
      assert.ok(file.href.startsWith(root.href));
      assert.ok(readFileSync(file).length > 0, url);
    }
  }
  const lines = page("research/research/출처.csv").trim().split(/\r?\n/).slice(1);
  assert.ok(lines.length >= 100);
  for (const line of lines) {
    const [label, path, expected] = line.split(",");
    assert.ok(label);
    const u = new URL(path, research);
    assert.ok(u.href.startsWith(root.href));
    let bytes = readFileSync(u);
    if (path.startsWith("../context/")) bytes = Buffer.from(bytes.toString().replaceAll("\r\n", "\n"));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), expected, path);
  }
});

test("the site uses the public facade drawings and the correct plan graphics", () => {
  const hub = page("research/research/index.js");
  for (const diagram of ["perspective.svg", "facade.svg"]) {
    assert.ok(hub.includes("context/" + diagram));
  }
  for (const plan of "ABC") {
    for (const kind of ["axon", "parallel"]) for (const type of ["", "-compact"]) {
      const svg = page("research/figures/03" + plan + "_" + kind + type + ".svg");
      assert.ok(svg.includes(plan + "안"));
      assert.ok(svg.includes("viewBox="));
    }
  }
});