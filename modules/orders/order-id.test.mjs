import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("./order-id.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const { encodeOrderRouteId, decodeOrderRouteId } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("Shopify order IDs round-trip through a URL-safe route segment", () => {
  const orderId = "gid://shopify/Order/450789472";
  const routeId = encodeOrderRouteId(orderId);
  assert.match(routeId, /^[A-Za-z0-9_-]+$/);
  assert.equal(decodeOrderRouteId(routeId), orderId);
});

test("invalid or unrelated route IDs are rejected", () => {
  assert.equal(decodeOrderRouteId("not-an-order"), null);
  assert.equal(decodeOrderRouteId(btoa("gid://shopify/Product/123").replace(/=/g, "")), null);
  assert.throws(() => encodeOrderRouteId("gid://shopify/Product/123"), /Invalid Shopify order ID/);
});
