import type { DocumentNode } from "graphql";
import {
  CART_CREATE,
  CART_LINES_ADD,
  CART_LINES_REMOVE,
  CART_LINES_UPDATE,
  CART_QUERY,
  COLLECTIONS_QUERY,
  COLLECTION_QUERY,
  PRODUCT_QUERY,
  PRODUCTS_QUERY,
} from "@/modules/commerce/shopify/graphql/operations";
import type {
  CommerceCart,
  CommerceCollection,
  CommerceCollectionProduct,
  CommerceProduct,
  CommerceProductDetail,
  CommerceProductVariant,
} from "@/modules/commerce/shopify/shared/types";
import { PRODUCT_DETAIL_QUERY, PRODUCT_VARIANT_QUERY } from "@/modules/commerce/shopify/graphql/operations";

type GraphQLExecutor = <T>(document: DocumentNode, variables?: Record<string, unknown>) => Promise<T>;
type EdgeConnection<T> = { nodes: T[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } };
type RawProduct = Omit<CommerceProduct, "images" | "variants"> & {
  images: EdgeConnection<NonNullable<CommerceProduct["featuredImage"]>>;
  variants: EdgeConnection<CommerceProduct["variants"][number]>;
};
type RawProductDetail = Omit<CommerceProductDetail, "media" | "mediaPageInfo"> & {
  media: EdgeConnection<CommerceProductDetail["media"][number]>;
};
type RawCart = Omit<CommerceCart, "lines"> & { lines: EdgeConnection<CommerceCart["lines"][number]> };
const DEFAULT_PRODUCT_MEDIA_PAGE_SIZE = 20;

function product(raw: RawProduct): CommerceProduct {
  return { ...raw, images: raw.images.nodes, variants: raw.variants.nodes };
}

function cart(raw: RawCart): CommerceCart {
  return { ...raw, lines: raw.lines.nodes };
}

function productDetail(raw: RawProductDetail): CommerceProductDetail {
  return { ...raw, media: raw.media.nodes, mediaPageInfo: raw.media.pageInfo };
}

function assertMutation<T extends { userErrors: Array<{ message: string }> }>(result: T) {
  if (result.userErrors.length) throw new Error(result.userErrors.map((item) => item.message).join("; "));
}

export function createStorefrontCommerceService(graphql: GraphQLExecutor) {
  return {
    async listProducts({ first = 12, after, query }: { first?: number; after?: string; query?: string } = {}) {
      const data = await graphql<{ products: EdgeConnection<RawProduct> }>(PRODUCTS_QUERY, { first, after, query });
      return { ...data.products, nodes: data.products.nodes.map(product) };
    },
    async getProduct(handle: string) {
      const data = await graphql<{ product: RawProduct | null }>(PRODUCT_QUERY, { handle });
      return data.product ? product(data.product) : null;
    },
    async getProductDetail(handle: string, mediaAfter?: string, mediaFirst = DEFAULT_PRODUCT_MEDIA_PAGE_SIZE) {
      const data = await graphql<{ product: RawProductDetail | null }>(PRODUCT_DETAIL_QUERY, {
        handle,
        mediaFirst,
        mediaAfter,
      });
      return data.product ? productDetail(data.product) : null;
    },
    async getProductVariant(handle: string, selectedOptions: CommerceProductVariant["selectedOptions"]) {
      const data = await graphql<{
        product: { variantBySelectedOptions: CommerceProductVariant | null } | null;
      }>(PRODUCT_VARIANT_QUERY, { handle, selectedOptions });
      return data.product?.variantBySelectedOptions ?? null;
    },
    async listCollections({ first = 20, after }: { first?: number; after?: string } = {}) {
      const data = await graphql<{
        collections: EdgeConnection<Omit<CommerceCollection, "products" | "productsPageInfo">>;
      }>(COLLECTIONS_QUERY, { first, after });
      return data.collections;
    },
    async getCollection(handle: string, first = 12, after?: string) {
      const data = await graphql<{
        collection:
          | (Omit<CommerceCollection, "products" | "productsPageInfo"> & { products: EdgeConnection<CommerceCollectionProduct> })
          | null;
      }>(COLLECTION_QUERY, { handle, first, after });
      return data.collection
        ? {
            ...data.collection,
            products: data.collection.products.nodes,
            productsPageInfo: data.collection.products.pageInfo,
          }
        : null;
    },
    async searchProducts(query: string, first = 12) {
      const data = await graphql<{ products: EdgeConnection<RawProduct> }>(PRODUCTS_QUERY, { first, query });
      return { ...data.products, nodes: data.products.nodes.map(product) };
    },
    async getCart(id: string) {
      const data = await graphql<{ cart: RawCart | null }>(CART_QUERY, { id });
      return data.cart ? cart(data.cart) : null;
    },
    async createCart(variantId: string, quantity: number) {
      const data = await graphql<{
        cartCreate: {
          cart: { id: string; checkoutUrl: string } | null;
          userErrors: Array<{ message: string }>;
        };
      }>(CART_CREATE, { input: { lines: [{ merchandiseId: variantId, quantity }] } });
      assertMutation(data.cartCreate);
      if (!data.cartCreate.cart) throw new Error("Shopify did not create a cart");
      return data.cartCreate.cart;
    },
    async addCartLines(cartId: string, lines: Array<{ merchandiseId: string; quantity: number }>) {
      const data = await graphql<{
        cartLinesAdd: {
          cart: { id: string; checkoutUrl: string } | null;
          userErrors: Array<{ message: string }>;
        };
      }>(CART_LINES_ADD, {
        cartId,
        lines: lines.map((line) => ({ merchandiseId: line.merchandiseId, quantity: line.quantity })),
      });
      assertMutation(data.cartLinesAdd);
      if (!data.cartLinesAdd.cart) throw new Error("Shopify did not update the cart");
      return data.cartLinesAdd.cart;
    },
    async updateCartLines(cartId: string, lines: Array<{ id: string; quantity: number }>) {
      const data = await graphql<{
        cartLinesUpdate: {
          cart: { id: string; checkoutUrl: string } | null;
          userErrors: Array<{ message: string }>;
        };
      }>(CART_LINES_UPDATE, { cartId, lines });
      assertMutation(data.cartLinesUpdate);
      if (!data.cartLinesUpdate.cart) throw new Error("Shopify did not update the cart");
      return data.cartLinesUpdate.cart;
    },
    async removeCartLines(cartId: string, lineIds: string[]) {
      const data = await graphql<{
        cartLinesRemove: {
          cart: { id: string; checkoutUrl: string } | null;
          userErrors: Array<{ message: string }>;
        };
      }>(CART_LINES_REMOVE, { cartId, lineIds });
      assertMutation(data.cartLinesRemove);
      if (!data.cartLinesRemove.cart) throw new Error("Shopify did not update the cart");
      return data.cartLinesRemove.cart;
    },
  };
}
