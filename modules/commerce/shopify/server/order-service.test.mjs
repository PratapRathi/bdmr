import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import { print } from "graphql";

const require = createRequire(import.meta.url);

function loadTypeScript(sourceUrl, customRequire) {
  const source = readFileSync(new URL(sourceUrl, import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", compiled)(customRequire, loaded, loaded.exports);
  return loaded.exports;
}

const operations = loadTypeScript("../graphql/operations.ts", (name) => name === "graphql" ? require("graphql") : require(name));
let responder = async () => ({});
const calls = [];
const fakeCustomerGraphQL = async (token, document, variables) => {
  calls.push({ token, document, variables });
  return responder(token, document, variables);
};
const serviceModule = loadTypeScript("./service.ts", (name) => {
  if (name === "server-only") return {};
  if (name === "react") return { cache: (callback) => callback };
  if (name === "@/modules/commerce/shopify/server/client") return { customerGraphQL: fakeCustomerGraphQL, storefrontGraphQL: async () => ({}), ShopifyApiError: class ShopifyApiError extends Error {} };
  if (name === "@/modules/commerce/shopify/graphql/operations") return operations;
  if (name === "@/modules/commerce/shopify/shared/storefront-service") return { createStorefrontCommerceService: () => ({}) };
  if (name === "@/modules/commerce/shopify/shared/config") return {
    getShopifyDefaultCountryCode: () => "IN",
    normalizeShopifyCountryCode: (value) => value ?? "IN",
  };
  return require(name);
});

const summary = {
  id: "gid://shopify/Order/1001",
  name: "#1001",
  number: 1001,
  processedAt: "2026-12-10T10:00:00Z",
  financialStatus: "PAID",
  fulfillmentStatus: "FULFILLED",
  totalPrice: { amount: "1200.00", currencyCode: "INR" },
};
const lineItem = (id) => ({
  id,
  name: "BDMR Black Kaiser",
  variantTitle: "Round / LH",
  variantOptions: [{ name: "Handle", value: "Long" }],
  quantity: 1,
  sku: "BAT-1",
  image: { url: "https://cdn.shopify.test/bat.jpg", altText: "Black Kaiser" },
  price: { amount: "1200.00", currencyCode: "INR" },
  totalPrice: { amount: "1200.00", currencyCode: "INR" },
  totalDiscount: { amount: "0.00", currencyCode: "INR" },
});
const fulfillment = (id) => ({
  id,
  createdAt: "2026-12-11T10:00:00Z",
  status: "SUCCESS",
  latestShipmentStatus: "IN_TRANSIT",
  estimatedDeliveryAt: null,
  trackingInformation: [{ company: "Carrier", number: "TRACK-1", url: "https://carrier.test/TRACK-1" }],
});

test("order history uses the requested cursor and returns Shopify's customer-facing name", async () => {
  calls.length = 0;
  responder = async (_token, document) => {
    assert.equal(document, operations.CUSTOMER_ORDERS_QUERY);
    return { customer: { orders: { nodes: [summary], pageInfo: { hasNextPage: true, endCursor: "cursor-2" } } } };
  };

  const result = await serviceModule.shopifyCommerceService.getCustomerOrders("server-token", 20, "cursor-1");
  assert.equal(result.nodes[0].name, "#1001");
  assert.equal(result.pageInfo.endCursor, "cursor-2");
  assert.deepEqual(calls[0].variables, { first: 20, after: "cursor-1" });
  assert.match(print(operations.CUSTOMER_ORDERS_QUERY), /sortKey: PROCESSED_AT, reverse: true/);
});

test("order details load all line items and fulfillments with totals, address and tracking", async () => {
  calls.length = 0;
  responder = async (_token, document) => {
    if (document === operations.CUSTOMER_ORDER_QUERY) {
      return { order: {
        ...summary,
        confirmationNumber: "BDMR-1001",
        cancelledAt: null,
        cancelReason: null,
        subtotal: { amount: "1200.00", currencyCode: "INR" },
        totalShipping: { amount: "0.00", currencyCode: "INR" },
        totalTax: { amount: "0.00", currencyCode: "INR" },
        totalRefunded: { amount: "0.00", currencyCode: "INR" },
        shippingAddress: { firstName: "A", lastName: "Customer", company: null, address1: "1 Main Road", address2: null, city: "Meerut", zoneCode: "UP", province: "Uttar Pradesh", countryCode: "IN", country: "India", zip: "250001" },
        lineItems: { nodes: [lineItem("line-1")], pageInfo: { hasNextPage: true, endCursor: "line-cursor" } },
        fulfillments: { nodes: [fulfillment("fulfillment-1")], pageInfo: { hasNextPage: true, endCursor: "fulfillment-cursor" } },
      } };
    }
    if (document === operations.CUSTOMER_ORDER_MORE_LINE_ITEMS_QUERY) {
      return { order: { lineItems: { nodes: [lineItem("line-2")], pageInfo: { hasNextPage: false, endCursor: null } } } };
    }
    if (document === operations.CUSTOMER_ORDER_MORE_FULFILLMENTS_QUERY) {
      return { order: { fulfillments: { nodes: [fulfillment("fulfillment-2")], pageInfo: { hasNextPage: false, endCursor: null } } } };
    }
    throw new Error("Unexpected order operation");
  };

  const result = await serviceModule.shopifyCommerceService.getCustomerOrder("server-token", summary.id);
  assert.equal(result.lineItems.length, 2);
  assert.equal(result.fulfillments.length, 2);
  assert.equal(result.shippingAddress.countryCode, "IN");
  assert.equal(result.fulfillments[0].trackingInformation[0].url, "https://carrier.test/TRACK-1");
  assert.equal(result.totalPrice.amount, "1200.00");
  assert.deepEqual(calls.map(({ document }) => document), [
    operations.CUSTOMER_ORDER_QUERY,
    operations.CUSTOMER_ORDER_MORE_LINE_ITEMS_QUERY,
    operations.CUSTOMER_ORDER_MORE_FULFILLMENTS_QUERY,
  ]);
  assert.deepEqual(calls.map(({ variables }) => variables.after ?? null), [null, "line-cursor", "fulfillment-cursor"]);
});

test("order details return null when Shopify does not expose that order to the customer", async () => {
  responder = async () => ({ order: null });
  assert.equal(await serviceModule.shopifyCommerceService.getCustomerOrder("server-token", "gid://shopify/Order/foreign"), null);
});

test("order details preserve nullable address, image, totals, fulfillment and tracking data", async () => {
  responder = async () => ({ order: {
    ...summary,
    fulfillmentStatus: null,
    confirmationNumber: null,
    cancelledAt: null,
    cancelReason: null,
    subtotal: null,
    totalShipping: null,
    totalTax: null,
    totalRefunded: { amount: "0.00", currencyCode: "INR" },
    shippingAddress: null,
    lineItems: { nodes: [{ ...lineItem("line-nullable"), variantTitle: null, variantOptions: null, image: null, price: null, totalPrice: null }], pageInfo: { hasNextPage: false, endCursor: null } },
    fulfillments: { nodes: [{ ...fulfillment("fulfillment-nullable"), status: null, latestShipmentStatus: null, estimatedDeliveryAt: null, trackingInformation: [{ company: null, number: null, url: null }] }], pageInfo: { hasNextPage: false, endCursor: null } },
  } });

  const result = await serviceModule.shopifyCommerceService.getCustomerOrder("server-token", summary.id);
  assert.equal(result.shippingAddress, null);
  assert.equal(result.subtotal, null);
  assert.equal(result.lineItems[0].image, null);
  assert.equal(result.lineItems[0].totalPrice, null);
  assert.equal(result.fulfillments[0].trackingInformation[0].url, null);
});

test("order documents include customer order, line item, address and carrier detail fields", () => {
  assert.match(print(operations.CUSTOMER_ORDER_QUERY), /lineItems\(first: \$first\)/);
  assert.match(print(operations.CUSTOMER_ORDER_QUERY), /shippingAddress/);
  assert.match(print(operations.CUSTOMER_ORDER_QUERY), /totalRefunded/);
  assert.match(print(operations.CUSTOMER_ORDER_QUERY), /trackingInformation\s*\{[\s\S]*company[\s\S]*number[\s\S]*url/);
  assert.match(print(operations.CUSTOMER_ORDER_MORE_LINE_ITEMS_QUERY), /after: \$after/);
});
