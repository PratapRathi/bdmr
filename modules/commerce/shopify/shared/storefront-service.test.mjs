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
const storefrontService = loadTypeScript("./storefront-service.ts", (name) => {
  if (name === "@/modules/commerce/shopify/graphql/operations") return operations;
  if (name === "@/modules/commerce/shopify/shared/config") return {
    getShopifyDefaultCountryCode: () => "IN",
    getShopifyProductMetafieldIdentifiers: () => [],
    normalizeShopifyCountryCode: (countryCode) => /^[A-Z]{2}$/i.test(countryCode ?? "") ? countryCode.toUpperCase() : "IN",
  };
  return require(name);
});

test("product and selected-variant operations use the country passed to the Storefront service", async () => {
  const calls = [];
  const variant = { id: "gid://shopify/ProductVariant/1", availableForSale: true };
  const service = storefrontService.createStorefrontCommerceService(async (document, variables) => {
    calls.push({ operation: print(document), variables });
    if (document === operations.PRODUCT_VARIANT_QUERY) return { product: { variantBySelectedOptions: variant } };
    return { product: { media: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } }, metafields: [] } };
  });

  assert.equal(await service.getProductVariant("bat", [{ name: "Handle", value: "Long" }], "IN"), variant);
  await service.getProductDetail("bat", "IN");

  assert.equal(calls[0].variables.countryCode, "IN");
  assert.equal(calls[1].variables.countryCode, "IN");
  assert.match(calls[0].operation, /@inContext\(country: \$countryCode\)/);
  assert.match(calls[1].operation, /@inContext\(country: \$countryCode\)/);
});

test("cart availability checks use the same selected country context as product queries", async () => {
  const calls = [];
  const service = storefrontService.createStorefrontCommerceService(async (document, variables) => {
    calls.push({ operation: print(document), variables });
    return { node: { id: "gid://shopify/ProductVariant/1", title: "Round / LH", availableForSale: false, price: { amount: "100", currencyCode: "INR" }, product: { title: "BDMR Bat" } } };
  });

  const availability = await service.getVariantAvailability("gid://shopify/ProductVariant/1", "GB");
  assert.equal(availability.availableForSale, false);
  assert.equal(availability.productTitle, "BDMR Bat");
  assert.equal(calls[0].variables.countryCode, "GB");
  assert.equal(calls[0].variables.id, "gid://shopify/ProductVariant/1");
  assert.match(calls[0].operation, /@inContext\(country: \$countryCode\)/);
});

test("cart line unit prices preserve Shopify's decimal amount and currency", async () => {
  const variantPrice = { amount: "9286100.00", currencyCode: "INR" };
  const service = storefrontService.createStorefrontCommerceService(async (document) => {
    assert.equal(document, operations.CART_QUERY);
    return {
      cart: {
        id: "gid://shopify/Cart/example",
        checkoutUrl: "https://shop.test/checkout/example",
        buyerIdentity: { countryCode: "IN", email: null, customer: null },
        totalQuantity: 1,
        cost: { subtotalAmount: variantPrice, totalAmount: variantPrice, totalTaxAmount: null },
        lines: {
          nodes: [{
            id: "gid://shopify/CartLine/example",
            quantity: 1,
            attributes: [],
            sellingPlanAllocation: null,
            merchandise: {
              id: "gid://shopify/ProductVariant/1",
              title: "Round / LH",
              sku: null,
              availableForSale: true,
              price: variantPrice,
              selectedOptions: [],
              image: null,
              product: { id: "gid://shopify/Product/1", handle: "bat", title: "BDMR Bat", featuredImage: null },
            },
            cost: { amountPerQuantity: variantPrice, subtotalAmount: variantPrice, totalAmount: variantPrice },
          }],
          pageInfo: { hasNextPage: false, endCursor: null },
        },
        warnings: [],
      },
    };
  });

  const cart = await service.getCart("gid://shopify/Cart/example");
  assert.deepEqual(cart.lines[0].cost.amountPerQuantity, variantPrice);
  assert.deepEqual(cart.lines[0].merchandise.price, variantPrice);
});

test("expired cart during line pagination is treated as a missing cart for recovery", async () => {
  const service = storefrontService.createStorefrontCommerceService(async (document) => {
    if (document === operations.CART_QUERY) {
      return { cart: { id: "gid://shopify/Cart/expired", lines: { nodes: [], pageInfo: { hasNextPage: true, endCursor: "next" } } } };
    }
    if (document === operations.CART_MORE_LINES) return { cart: null };
    throw new Error("Unexpected cart operation");
  });

  assert.equal(await service.getCart("gid://shopify/Cart/expired"), null);
});

test("cart read network errors are not converted into expiration", async () => {
  const service = storefrontService.createStorefrontCommerceService(async () => {
    throw new Error("Network unavailable");
  });

  await assert.rejects(service.getCart("gid://shopify/Cart/saved"), /Network unavailable/);
});

test("Shopify product search passes the shopper country and returns a connection", async () => {
  let request;
  const product = { id: "gid://shopify/Product/1", handle: "black-kaiser", title: "BDMR Black Kaiser", tags: [], featuredImage: null, priceRange: { minVariantPrice: { amount: "1000", currencyCode: "INR" }, maxVariantPrice: { amount: "1200", currencyCode: "INR" } }, images: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } }, variants: { nodes: [] } };
  const service = storefrontService.createStorefrontCommerceService(async (document, variables) => {
    request = { document, variables };
    return { products: { nodes: [product], pageInfo: { hasNextPage: false, endCursor: null } } };
  });

  const result = await service.searchProducts("Black Kaiser", 5, "IN");
  assert.equal(print(request.document), print(operations.PRODUCTS_QUERY));
  assert.deepEqual(request.variables, { first: 5, query: "Black Kaiser", countryCode: "IN" });
  assert.equal(result.nodes[0].handle, "black-kaiser");
  assert.equal(result.pageInfo.hasNextPage, false);
});

test("product operations parse with a country context", () => {
  for (const operation of [operations.PRODUCTS_QUERY, operations.PRODUCT_QUERY, operations.PRODUCT_DETAIL_QUERY, operations.PRODUCT_VARIANT_QUERY, operations.PRODUCT_VARIANT_AVAILABILITY_QUERY, operations.COLLECTION_QUERY]) {
    assert.match(print(operation), /@inContext\(country: \$countryCode\)/);
  }
});
