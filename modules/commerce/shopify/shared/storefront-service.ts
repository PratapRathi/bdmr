import type { DocumentNode } from "graphql";
import {
  CART_CREATE,
  CART_MORE_LINES,
  CART_BUYER_UPDATE,
  CART_LINES_ADD,
  CART_LINES_REMOVE,
  CART_LINES_UPDATE,
  CART_QUERY,
  COLLECTIONS_QUERY,
  COLLECTION_QUERY,
  PRODUCT_QUERY,
  PRODUCT_VARIANT_AVAILABILITY_QUERY,
  PRODUCTS_QUERY,
} from "@/modules/commerce/shopify/graphql/operations";
import type {
  CommerceCart,
  CartLineInput,
  CartBuyerInput,
  CartWarning,
  CommerceCollection,
  CommerceCollectionProduct,
  CommerceProduct,
  CommerceProductDetail,
  CommerceProductMetafield,
  CommerceProductVariant,
  CommerceVariantAvailability,
} from "@/modules/commerce/shopify/shared/types";
import { getShopifyDefaultCountryCode, getShopifyProductMetafieldIdentifiers, normalizeShopifyCountryCode } from "@/modules/commerce/shopify/shared/config";
import { PRODUCT_DETAIL_QUERY, PRODUCT_VARIANT_QUERY } from "@/modules/commerce/shopify/graphql/operations";

type GraphQLExecutor = <T>(document: DocumentNode, variables?: Record<string, unknown>) => Promise<T>;
type EdgeConnection<T> = { nodes: T[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } };
type RawProduct = Omit<CommerceProduct, "images" | "variants"> & {
  images: EdgeConnection<NonNullable<CommerceProduct["featuredImage"]>>;
  variants: EdgeConnection<CommerceProduct["variants"][number]>;
};
type RawProductDetail = Omit<CommerceProductDetail, "media" | "mediaPageInfo" | "metafields"> & {
  media: EdgeConnection<CommerceProductDetail["media"][number]>;
  metafields: Array<CommerceProductMetafield | null>;
};
type RawCartLine = Omit<CommerceCart["lines"][number], "sellingPlanId"> & {
  sellingPlanAllocation: { sellingPlan: { id: string } } | null;
};
type RawCart = Omit<CommerceCart, "lines"> & { lines: EdgeConnection<RawCartLine> };
const DEFAULT_PRODUCT_MEDIA_PAGE_SIZE = 20;

function product(raw: RawProduct): CommerceProduct {
  return { ...raw, images: raw.images.nodes, variants: raw.variants.nodes };
}


function productDetail(raw: RawProductDetail): CommerceProductDetail {
  return {
    ...raw,
    media: raw.media.nodes,
    mediaPageInfo: raw.media.pageInfo,
    metafields: raw.metafields.filter((metafield): metafield is CommerceProductMetafield => metafield !== null),
  };
}

export class CartMutationError extends Error {}
export class CartExpiredError extends CartMutationError {}

export function createStorefrontCommerceService(graphql: GraphQLExecutor) {
  async function completeCart(raw: RawCart, warnings: CartWarning[] = []): Promise<CommerceCart> {
    const lines = raw.lines.nodes.map(({ sellingPlanAllocation, ...line }) => ({
      ...line,
      sellingPlanId: sellingPlanAllocation?.sellingPlan.id ?? null,
    }));
    let page = raw.lines.pageInfo;
    while (page.hasNextPage && page.endCursor) {
      const data = await graphql<{ cart: { lines: EdgeConnection<RawCartLine> } | null }>(CART_MORE_LINES, { id: raw.id, after: page.endCursor });
      if (!data.cart) throw new CartExpiredError("Shopify cart is no longer available.");
      lines.push(...data.cart.lines.nodes.map(({ sellingPlanAllocation, ...line }) => ({
        ...line,
        sellingPlanId: sellingPlanAllocation?.sellingPlan.id ?? null,
      })));
      page = data.cart.lines.pageInfo;
    }
    return { ...raw, lines, warnings };
  }
  async function mutate(document: DocumentNode, field: string, variables: Record<string, unknown>) {
    const data = await graphql<Record<string, { cart: RawCart | null; userErrors: Array<{ message: string }>; warnings: CartWarning[] }>>(document, variables);
    const result = data[field];
    if (result.userErrors.length) throw new CartMutationError(result.userErrors.map((error) => error.message).join("; "));
    if (!result.cart) throw new CartMutationError("Your cart could not be updated. Please refresh it.");
    return completeCart(result.cart, result.warnings);
  }
  return {
    async listProducts({ first = 12, after, query, countryCode = getShopifyDefaultCountryCode() }: { first?: number; after?: string; query?: string; countryCode?: string } = {}) {
      const data = await graphql<{ products: EdgeConnection<RawProduct> }>(PRODUCTS_QUERY, { first, after, query, countryCode: normalizeShopifyCountryCode(countryCode) });
      return { ...data.products, nodes: data.products.nodes.map(product) };
    },
    async getProduct(handle: string, countryCode = getShopifyDefaultCountryCode()) {
      const data = await graphql<{ product: RawProduct | null }>(PRODUCT_QUERY, { handle, countryCode: normalizeShopifyCountryCode(countryCode) });
      return data.product ? product(data.product) : null;
    },
    async getProductDetail(handle: string, countryCode = getShopifyDefaultCountryCode(), mediaAfter?: string, mediaFirst = DEFAULT_PRODUCT_MEDIA_PAGE_SIZE) {
      const data = await graphql<{ product: RawProductDetail | null }>(PRODUCT_DETAIL_QUERY, {
        handle,
        mediaFirst,
        mediaAfter,
        countryCode: normalizeShopifyCountryCode(countryCode),
        metafieldIdentifiers: getShopifyProductMetafieldIdentifiers(),
      });
      return data.product ? productDetail(data.product) : null;
    },
    async getProductVariant(handle: string, selectedOptions: CommerceProductVariant["selectedOptions"], countryCode = getShopifyDefaultCountryCode()) {
      const data = await graphql<{
        product: { variantBySelectedOptions: CommerceProductVariant | null } | null;
      }>(PRODUCT_VARIANT_QUERY, { handle, selectedOptions, countryCode: normalizeShopifyCountryCode(countryCode) });
      return data.product?.variantBySelectedOptions ?? null;
    },
    async getVariantAvailability(variantId: string, countryCode = getShopifyDefaultCountryCode()) {
      const data = await graphql<{
        node: (Omit<CommerceVariantAvailability, "productTitle"> & { product: { title: string } }) | null;
      }>(PRODUCT_VARIANT_AVAILABILITY_QUERY, { id: variantId, countryCode: normalizeShopifyCountryCode(countryCode) });
      return data.node ? { ...data.node, productTitle: data.node.product.title } : null;
    },
    async listCollections({ first = 20, after }: { first?: number; after?: string } = {}) {
      const data = await graphql<{
        collections: EdgeConnection<Omit<CommerceCollection, "products" | "productsPageInfo">>;
      }>(COLLECTIONS_QUERY, { first, after });
      return data.collections;
    },
    async getCollection(handle: string, first = 12, after?: string, countryCode = getShopifyDefaultCountryCode()) {
      const data = await graphql<{
        collection:
          | (Omit<CommerceCollection, "products" | "productsPageInfo"> & { products: EdgeConnection<CommerceCollectionProduct> })
          | null;
      }>(COLLECTION_QUERY, { handle, first, after, countryCode: normalizeShopifyCountryCode(countryCode) });
      return data.collection
        ? {
            ...data.collection,
            products: data.collection.products.nodes,
            productsPageInfo: data.collection.products.pageInfo,
          }
        : null;
    },
    async searchProducts(query: string, first = 12, countryCode = getShopifyDefaultCountryCode()) {
      const data = await graphql<{ products: EdgeConnection<RawProduct> }>(PRODUCTS_QUERY, { first, query, countryCode: normalizeShopifyCountryCode(countryCode) });
      return { ...data.products, nodes: data.products.nodes.map(product) };
    },
    async getCart(id: string) {
      const data = await graphql<{ cart: RawCart | null }>(CART_QUERY, { id });
      if (!data.cart) return null;
      try {
        return await completeCart(data.cart);
      } catch (error) {
        if (error instanceof CartExpiredError) return null;
        throw error;
      }
    },
    createCart(variantId: string, quantity: number) {
      return mutate(CART_CREATE, "cartCreate", { input: { lines: [{ merchandiseId: variantId, quantity }] } });
    },
    createEmptyCart(buyerIdentity?: CartBuyerInput) {
      return mutate(CART_CREATE, "cartCreate", { input: { buyerIdentity } });
    },
    addCartLines(cartId: string, lines: CartLineInput[]) {
      return mutate(CART_LINES_ADD, "cartLinesAdd", { cartId, lines });
    },
    updateCartLines(cartId: string, lines: Array<{ id: string; quantity: number; attributes?: Array<{ key: string; value: string }> }>) {
      return mutate(CART_LINES_UPDATE, "cartLinesUpdate", { cartId, lines });
    },
    removeCartLines(cartId: string, lineIds: string[]) {
      return mutate(CART_LINES_REMOVE, "cartLinesRemove", { cartId, lineIds });
    },
    updateCartBuyer(cartId: string, buyerIdentity: CartBuyerInput) {
      return mutate(CART_BUYER_UPDATE, "cartBuyerIdentityUpdate", { cartId, buyerIdentity });
    },
  };
}
