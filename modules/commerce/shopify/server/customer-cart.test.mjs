import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
const require = createRequire(import.meta.url);

function fixture() {
  let remote = null;
  let local = null;
  let permitted = false;
  const source = readFileSync(new URL("./customer-cart.ts", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const loaded = { exports: {} };
  const customRequire = (name) => {
    if (name === "server-only") return {};
    if (name === "./cart-seal") return { sealCart: JSON.stringify, unsealCart: JSON.parse };
    if (name === "./cart-session") return { CartSessionError: Error };
    if (name === "../graphql/operations") return { CUSTOMER_CART_QUERY: "read", CUSTOMER_CART_SET: "save" };
    if (name === "./client") return { customerGraphQL: async (_token, operation, variables) => {
      if (operation === "read") return { customer: { id: "customer-a", metafield: remote } };
      if (!permitted) return { metafieldsSet: { userErrors: [{ code: "INVALID" }], metafields: null } };
      remote = { value: variables.metafields[0].value, compareDigest: "saved" };
      return { metafieldsSet: { userErrors: [], metafields: [{ compareDigest: "saved" }] } };
    } };
    return require(name);
  };
  new Function("require", "module", "exports", compiled)(customRequire, loaded, loaded.exports);
  const storage = { read: () => local, save: (value) => { local = structuredClone(value); } };
  return { store: () => loaded.exports.customerCartStore("token", storage), enable: () => { permitted = true; }, setLocal: (value) => { local = value; }, get local() { return local; }, get remote() { return remote; } };
}

test("rejected Shopify save preserves account cart and reload restores it", async () => {
  const f = fixture(); const store = f.store(); const record = await store.read();
  record.cartId = "account-cart";
  assert.equal(await store.save(record), true);
  assert.equal(store.deviceOnly, true);
  assert.equal(f.local.cartId, "account-cart");
  const reloaded = f.store(); assert.equal((await reloaded.read()).cartId, "account-cart");
  assert.equal(reloaded.deviceOnly, true);
});

test("browser fallback promotes to Shopify after metafield setup", async () => {
  const f = fixture(); const store = f.store();
  await store.save({ customerId: "customer-a", cartId: "account-cart", merged: ["guest-receipt"], digest: null });
  f.enable(); const next = f.store(); const restored = await next.read();
  assert.equal(restored.cartId, "account-cart"); assert.equal(next.deviceOnly, false);
  assert.equal(JSON.parse(f.remote.value).cartId, "account-cart");
  assert.deepEqual(JSON.parse(f.remote.value).merged, ["guest-receipt"]);
});

test("fallback never restores a different customer's cart", async () => {
  const f = fixture(); f.setLocal({ customerId: "customer-b", cartId: "private", merged: [] });
  assert.equal((await f.store().read()).cartId, null);
});
