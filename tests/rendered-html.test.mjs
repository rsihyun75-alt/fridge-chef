import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("keeps the fridge chef product flow in the Next.js app", async () => {
  const [page, layout, route, packageJson, envExample] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/analyze/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../.env.example", import.meta.url), "utf8"),
  ]);

  assert.match(page, /FormData/);
  assert.match(page, /capture="environment"/);
  assert.match(page, /오늘의 성향/);
  assert.match(page, /내 냉장고 분석하기/);
  assert.match(layout, /냉장고 한 끼/);
  assert.match(route, /api\.openai\.com\/v1\/responses/);
  assert.match(route, /input_image/);
  assert.match(route, /mode: "demo"/);
  assert.match(packageJson, /"build": "next build"/);
  assert.doesNotMatch(packageJson, /vinext|wrangler/);
  assert.match(envExample, /OPENAI_API_KEY=/);
});
