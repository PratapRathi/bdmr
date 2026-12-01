import "server-only";
import { customerGraphQL, storefrontGraphQL } from "@/modules/commerce/shopify/server/client";
import {
  CART_CREATE, CART_LINES_ADD, CART_LINES_REMOVE, CART_LINES_UPDATE, CART_QUERY,
  COLLECTIONS_QUERY, COLLECTION_QUERY, CUSTOMER_ADDRESSES_QUERY, CUSTOMER_ORDERS_QUERY,
  CUSTOMER_PROFILE_QUERY, PRODUCT_QUERY, PRODUCTS_QUERY,
} from "@/modules/commerce/shopify/graphql/operations";
import type { CommerceCart, CommerceCollection, CommerceProduct, Connection, CustomerAddress, CustomerOrder, CustomerProfile } from "@/modules/commerce/shopify/shared/types";

type EdgeConnection<T> = { nodes: T[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } };
type RawProduct = Omit<CommerceProduct, "images" | "variants"> & { images: EdgeConnection<NonNullable<CommerceProduct["featuredImage"]>>; variants: EdgeConnection<CommerceProduct["variants"][number]> };
type RawCart = Omit<CommerceCart, "lines"> & { lines: EdgeConnection<CommerceCart["lines"][number]> };
const normalizeConnection = <T>(connection: EdgeConnection<T>): Connection<T> => connection;

export interface CommerceService {
  listProducts(input?: { first?: number; after?: string; query?: string }): Promise<Connection<CommerceProduct>>;
  getProduct(handle: string): Promise<CommerceProduct | null>;
  listCollections(input?: { first?: number; after?: string }): Promise<Connection<Omit<CommerceCollection, "products">>>;
  getCollection(handle: string, first?: number): Promise<CommerceCollection | null>;
  searchProducts(query: string, first?: number): Promise<Connection<CommerceProduct>>;
  getCart(id: string): Promise<CommerceCart | null>;
  createCart(variantId: string, quantity: number): Promise<{ id: string; checkoutUrl: string }>;
  addCartLines(cartId: string, lines: Array<{ merchandiseId: string; quantity: number }>): Promise<{ id: string; checkoutUrl: string }>;
  updateCartLines(cartId: string, lines: Array<{ id: string; quantity: number }>): Promise<{ id: string; checkoutUrl: string }>;
  removeCartLines(cartId: string, lineIds: string[]): Promise<{ id: string; checkoutUrl: string }>;
  getCustomerProfile(token: string): Promise<CustomerProfile>;
  getCustomerOrders(token: string, first?: number, after?: string): Promise<Connection<CustomerOrder>>;
  getCustomerAddresses(token: string, first?: number, after?: string): Promise<Connection<CustomerAddress>>;
}

function product(raw: RawProduct): CommerceProduct {
  return { ...raw, images: raw.images.nodes, variants: raw.variants.nodes };
}
function cart(raw: RawCart): CommerceCart {
  return { ...raw, lines: raw.lines.nodes };
}
function assertMutation<T extends { userErrors: Array<{ message: string }> }>(result: T) {
  if (result.userErrors.length) throw new Error(result.userErrors.map((item) => item.message).join("; "));
}

export const shopifyCommerceService: CommerceService = {
  async listProducts({ first = 12, after, query } = {}) {
    const data = await storefrontGraphQL<{ products: EdgeConnection<RawProduct> }>(PRODUCTS_QUERY, { first, after, query });
    return { ...data.products, nodes: data.products.nodes.map(product) };
  },
  async getProduct(handle) {
    const data = await storefrontGraphQL<{ product: RawProduct | null }>(PRODUCT_QUERY, { handle });
    return data.product ? product(data.product) : null;
  },
  async listCollections({ first = 20, after } = {}) {
    const data = await storefrontGraphQL<{ collections: EdgeConnection<Omit<CommerceCollection, "products">> }>(COLLECTIONS_QUERY, { first, after });
    return normalizeConnection(data.collections);
  },
  async getCollection(handle, first = 12) {
    const data = await storefrontGraphQL<{ collection: (Omit<CommerceCollection, "products"> & { products: EdgeConnection<RawProduct> }) | null }>(COLLECTION_QUERY, { handle, first });
    return data.collection ? { ...data.collection, products: data.collection.products.nodes.map(product) } : null;
  },
  async searchProducts(query, first = 12) {
    const data = await storefrontGraphQL<{ products: EdgeConnection<RawProduct> }>(PRODUCTS_QUERY, { first, query });
    return { ...data.products, nodes: data.products.nodes.map(product) };
  },
  async getCart(id) {
    const data = await storefrontGraphQL<{ cart: RawCart | null }>(CART_QUERY, { id });
    return data.cart ? cart(data.cart) : null;
  },
  async createCart(variantId, quantity) {
    const data = await storefrontGraphQL<{ cartCreate: { cart: { id: string; checkoutUrl: string } | null; userErrors: Array<{ message: string }> } }>(CART_CREATE, { input: { lines: [{ merchandiseId: variantId, quantity }] } });
    assertMutation(data.cartCreate);
    if (!data.cartCreate.cart) throw new Error("Shopify did not create a cart");
    return data.cartCreate.cart;
  },
  async addCartLines(cartId, lines) {
    const data = await storefrontGraphQL<{ cartLinesAdd: { cart: { id: string; checkoutUrl: string } | null; userErrors: Array<{ message: string }> } }>(CART_LINES_ADD, { cartId, lines: lines.map((line) => ({ merchandiseId: line.merchandiseId, quantity: line.quantity })) });
    assertMutation(data.cartLinesAdd);
    if (!data.cartLinesAdd.cart) throw new Error("Shopify did not update the cart");
    return data.cartLinesAdd.cart;
  },
  async updateCartLines(cartId, lines) {
    const data = await storefrontGraphQL<{ cartLinesUpdate: { cart: { id: string; checkoutUrl: string } | null; userErrors: Array<{ message: string }> } }>(CART_LINES_UPDATE, { cartId, lines });
    assertMutation(data.cartLinesUpdate);
    if (!data.cartLinesUpdate.cart) throw new Error("Shopify did not update the cart");
    return data.cartLinesUpdate.cart;
  },
  async removeCartLines(cartId, lineIds) {
    const data = await storefrontGraphQL<{ cartLinesRemove: { cart: { id: string; checkoutUrl: string } | null; userErrors: Array<{ message: string }> } }>(CART_LINES_REMOVE, { cartId, lineIds });
    assertMutation(data.cartLinesRemove);
    if (!data.cartLinesRemove.cart) throw new Error("Shopify did not update the cart");
    return data.cartLinesRemove.cart;
  },
  async getCustomerProfile(token) {
    const data = await customerGraphQL<{ customer: Omit<CustomerProfile, "phoneNumber"> & { phoneNumber: { phoneNumber: string } | null } }>(token, CUSTOMER_PROFILE_QUERY);
    return { ...data.customer, phoneNumber: data.customer.phoneNumber?.phoneNumber ?? null };
  },
  async getCustomerOrders(token, first = 10, after) {
    const data = await customerGraphQL<{ customer: { orders: Connection<CustomerOrder> } }>(token, CUSTOMER_ORDERS_QUERY, { first, after });
    return data.customer.orders;
  },
  async getCustomerAddresses(token, first = 20, after) {
    const data = await customerGraphQL<{ customer: { addresses: Connection<CustomerAddress> } }>(token, CUSTOMER_ADDRESSES_QUERY, { first, after });
    return data.customer.addresses;
  },
};
