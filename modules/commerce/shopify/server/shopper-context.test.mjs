import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
let token = null;
let countryCode = null;
const source = readFileSync(new URL("./shopper-context.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const loaded = { exports: {} };
const customRequire = (name) => {
  if (name === "server-only") return {};
  if (name === "@/modules/auth/server/customer-token") return { getAuthenticatedCustomerToken: async () => token };
  if (name === "@/modules/commerce/shopify/server/service") return { shopifyCommerceService: { getCustomerProfile: async () => ({ defaultAddress: countryCode ? { countryCode } : null }) } };
  if (name === "@/modules/commerce/shopify/shared/config") return {
    getShopifyDefaultCountryCode: () => "IN",
    normalizeShopifyCountryCode: (value) => /^[A-Z]{2}$/i.test(value ?? "") ? value.toUpperCase() : "IN",
  };
  return require(name);
};
new Function("require", "module", "exports", compiled)(customRequire, loaded, loaded.exports);

test("signed-in shopper context follows the default address country", async () => {
  token = "server-only-token";
  countryCode = "in";
  assert.equal(await loaded.exports.getShopperCountryCode(new Headers()), "IN");
});

test("the customer default country takes precedence over trusted edge country headers", async () => {
  token = "server-only-token";
  countryCode = "in";
  assert.equal(await loaded.exports.getShopperCountryCode(new Headers({ "cf-ipcountry": "GB" })), "IN");
});

test("guests and signed-in profiles without an address use trusted country headers before the configured default", async () => {
  token = null;
  countryCode = null;
  assert.equal(await loaded.exports.getShopperCountryCode(new Headers({ "x-vercel-ip-country": "GB" })), "GB");
  token = "server-only-token";
  assert.equal(await loaded.exports.getShopperCountryCode(new Headers({ "cf-ipcountry": "CA" })), "CA");
  assert.equal(await loaded.exports.getShopperCountryCode(new Headers({ "cf-ipcountry": "XX" })), "IN");
  assert.equal(await loaded.exports.getShopperCountryCode(new Headers({ "cf-ipcountry": "ZZ" })), "IN");
  assert.equal(await loaded.exports.getShopperCountryCode(new Headers({ "cf-ipcountry": "T1" })), "IN");
  assert.equal(await loaded.exports.getShopperCountryCode(new Headers()), "IN");
});

test("country precedence helper ignores malformed or unknown location headers", () => {
  assert.equal(loaded.exports.resolveShopperCountryCode(new Headers({ "x-vercel-ip-country": "u$" })), "IN");
  assert.equal(loaded.exports.resolveShopperCountryCode(new Headers({ "x-vercel-ip-country": "zz" })), "IN");
  assert.equal(loaded.exports.resolveShopperCountryCode(new Headers({ "cloudfront-viewer-country": "au" })), "AU");
  assert.equal(loaded.exports.resolveShopperCountryCode(new Headers({ "cf-ipcountry": "GB" }), "in"), "IN");
});
