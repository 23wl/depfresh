import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { listDeps } from "../src/index.js";

test("listDeps reads dependencies", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "df-"));
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ dependencies: { a: "1.0.0" }, devDependencies: { b: "2.0.0" } }));
  const r = listDeps(dir);
  assert.equal(r.length, 2);
  assert.ok(r.some((d) => d.name === "a"));
  assert.ok(r.some((d) => d.name === "b" && d.dev));
});

test("listDeps returns null without package.json", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "df-"));
  assert.equal(listDeps(dir), null);
});
