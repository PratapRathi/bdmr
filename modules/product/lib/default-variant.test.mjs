import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("./default-variant.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { hasOnlyShopifyDefaultVariant } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("recognizes Shopify's synthetic single default variant", () => {
  assert.equal(hasOnlyShopifyDefaultVariant([
    { name: "Title", optionValues: [{ name: "Default Title" }] },
  ]), true);
});

test("preserves meaningful single and multi-option selectors", () => {
  assert.equal(hasOnlyShopifyDefaultVariant([
    { name: "Size", optionValues: [{ name: "One Size" }] },
  ]), false);
  assert.equal(hasOnlyShopifyDefaultVariant([
    { name: "Size", optionValues: [{ name: "Small" }, { name: "Large" }] },
  ]), false);
  assert.equal(hasOnlyShopifyDefaultVariant([]), false);
});
