import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("./api.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;

function loadApi(fetchImplementation) {
  const loaded = { exports: {} };
  const customRequire = (name) => {
    if (name === "@/modules/commerce/shopify/shared/storefront-service") return { createStorefrontCommerceService: () => ({}) };
    if (name === "@/modules/commerce/shopify/client/storefront-client") return { storefrontGraphQL: async () => ({}) };
    throw new Error(`Unexpected import ${name}`);
  };
  new Function("require", "module", "exports", "fetch", compiled)(customRequire, loaded, loaded.exports, fetchImplementation);
  return loaded.exports.commerceApi;
}

test("header suggestions call the same-origin search API with a bounded query and abort signal", async () => {
  let request;
  const api = loadApi(async (url, options) => {
    request = { url, options };
    return { ok: true, json: async () => ({ nodes: [], pageInfo: { hasNextPage: false, endCursor: null } }) };
  });
  const controller = new AbortController();

  const result = await api.searchSuggestions("Black Kaiser", 5, controller.signal);
  assert.equal(request.url, "/api/commerce/search?q=Black+Kaiser&first=5");
  assert.equal(request.options.credentials, "same-origin");
  assert.equal(request.options.cache, "no-store");
  assert.equal(request.options.signal, controller.signal);
  assert.deepEqual(result.nodes, []);
});

test("header suggestions surface a safe commerce error", async () => {
  const api = loadApi(async () => ({ ok: false, json: async () => ({ error: "Search is unavailable" }) }));
  await assert.rejects(api.searchSuggestions("bat"), /Search is unavailable/);
});
