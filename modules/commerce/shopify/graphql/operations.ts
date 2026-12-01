export const PRODUCT_FIELDS = `
  id handle title description vendor productType availableForSale tags
  featuredImage { url altText width height }
  images(first: 10) { nodes { url altText width height } }
  priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
  variants(first: 100) { nodes { id title sku availableForSale price { amount currencyCode } selectedOptions { name value } } }
`;

export const PRODUCTS_QUERY = `query Products($first: Int!, $after: String, $query: String) {
  products(first: $first, after: $after, query: $query) { nodes { ${PRODUCT_FIELDS} } pageInfo { hasNextPage endCursor } }
}`;
export const PRODUCT_QUERY = `query Product($handle: String!) { product(handle: $handle) { ${PRODUCT_FIELDS} } }`;
export const COLLECTIONS_QUERY = `query Collections($first: Int!, $after: String) {
  collections(first: $first, after: $after) { nodes { id handle title description image { url altText width height } } pageInfo { hasNextPage endCursor } }
}`;
export const COLLECTION_QUERY = `query Collection($handle: String!, $first: Int!) {
  collection(handle: $handle) { id handle title description image { url altText width height } products(first: $first) { nodes { ${PRODUCT_FIELDS} } } }
}`;
export const CART_QUERY = `query Cart($id: ID!) {
  cart(id: $id) { id checkoutUrl totalQuantity cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } totalTaxAmount { amount currencyCode } }
    lines(first: 100) { nodes { id quantity merchandise { ... on ProductVariant { id title sku availableForSale price { amount currencyCode } selectedOptions { name value } product { id handle title featuredImage { url altText width height } } } } cost { amountPerQuantity { amount currencyCode } subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } } } }
  }
}`;
export const CART_CREATE = `mutation CartCreate($input: CartInput!) { cartCreate(input: $input) { cart { id checkoutUrl totalQuantity } userErrors { field message } } }`;
export const CART_LINES_ADD = `mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $cartId, lines: $lines) { cart { id checkoutUrl totalQuantity } userErrors { field message } } }`;
export const CART_LINES_UPDATE = `mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { id checkoutUrl totalQuantity } userErrors { field message } } }`;
export const CART_LINES_REMOVE = `mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) { cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { id checkoutUrl totalQuantity } userErrors { field message } } }`;
export const CUSTOMER_PROFILE_QUERY = `query CustomerProfile { customer { id emailAddress firstName lastName phoneNumber { phoneNumber } defaultAddress { id firstName lastName address1 address2 city province country zip phoneNumber } } }`;
export const CUSTOMER_ORDERS_QUERY = `query CustomerOrders($first: Int!, $after: String) { customer { orders(first: $first, after: $after, sortKey: PROCESSED_AT, reverse: true) { nodes { id number processedAt financialStatus fulfillmentStatus totalPrice { amount currencyCode } } pageInfo { hasNextPage endCursor } } } }`;
export const CUSTOMER_ADDRESSES_QUERY = `query CustomerAddresses($first: Int!, $after: String) { customer { addresses(first: $first, after: $after) { nodes { id firstName lastName address1 address2 city province country zip phoneNumber } pageInfo { hasNextPage endCursor } } } }`;
