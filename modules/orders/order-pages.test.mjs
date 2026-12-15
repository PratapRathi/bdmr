import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("./order-pages.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const loaded = { exports: {} };
new Function("require", "module", "exports", compiled)((name) => {
  if (name === "@/modules/commerce/shopify/shared/types") return {};
  throw new Error(`Unexpected import ${name}`);
}, loaded, loaded.exports);

test("overlapping cursor pages render each Shopify order once", () => {
  const order = (id) => ({ id, name: `#${id}`, number: Number(id), processedAt: "2026-12-10T10:00:00Z", financialStatus: "PAID", fulfillmentStatus: "FULFILLED", totalPrice: { amount: "1.00", currencyCode: "INR" } });
  const pages = [
    { nodes: [order("1"), order("2")], pageInfo: { hasNextPage: true, endCursor: "cursor-a" } },
    { nodes: [order("2"), order("3")], pageInfo: { hasNextPage: false, endCursor: null } },
  ];
  assert.deepEqual(loaded.exports.flattenUniqueOrderPages(pages).map(({ id }) => id), ["1", "2", "3"]);
});
