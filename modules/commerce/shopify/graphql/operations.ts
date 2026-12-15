import { parse } from "graphql";

export const PRODUCT_FIELDS = `
  id handle title description vendor productType availableForSale tags
  featuredImage { url altText width height }
  images(first: 10) { nodes { url altText width height } }
  priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
  variants(first: 100) { nodes { id title sku availableForSale price { amount currencyCode } selectedOptions { name value } } }
`;

/** <============================= Store-front API =============================> */

export const MAIN_MENU_QUERY = parse(`
  query GetMainMenu($handle: String = "main-menu") {
  menu(handle: $handle) {
    title
    items {
      title
      url
      resource {
        __typename ... on Collection {
          image {
            url
          }
        }
      }
      items {
        title
        url
      }
    }
  }
}
`);

export const BRAND_DETAILS_QUERY = parse(`
  query GetBrandLogos {
  shop {
    name
    brand {
      logo {
        image {
          url
        }
      }
    }
  }
}
`);

export const PRODUCTS_QUERY = parse(`query Products($first: Int!, $after: String, $query: String, $countryCode: CountryCode!) @inContext(country: $countryCode) {
  products(first: $first, after: $after, query: $query) { nodes { ${PRODUCT_FIELDS} } pageInfo { hasNextPage endCursor } }
}`);
export const PRODUCT_QUERY = parse(
  `query Product($handle: String!, $countryCode: CountryCode!) @inContext(country: $countryCode) { product(handle: $handle) { ${PRODUCT_FIELDS} } }`,
);
const PRODUCT_VARIANT_FIELDS = `
  id title sku availableForSale price { amount currencyCode }
  compareAtPrice { amount currencyCode }
  selectedOptions { name value }
  image { url altText width height }
  requiresComponents
`;
export const PRODUCT_DETAIL_QUERY =
  parse(`query ProductDetail($handle: String!, $mediaFirst: Int!, $mediaAfter: String, $metafieldIdentifiers: [HasMetafieldsIdentifier!]!, $countryCode: CountryCode!) @inContext(country: $countryCode) {
  product(handle: $handle) {
    id handle title description descriptionHtml vendor productType availableForSale requiresSellingPlan tags
    metafields(identifiers: $metafieldIdentifiers) { namespace key type value }
    featuredImage { url altText width height }
    priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
    seo { title description }
    options {
      name
      optionValues {
        id name
        swatch {
          color
          image { previewImage { url altText width height } }
        }
      }
    }
    selectedVariant: selectedOrFirstAvailableVariant { ${PRODUCT_VARIANT_FIELDS} }
    media(first: $mediaFirst, after: $mediaAfter) {
      nodes {
        id alt mediaContentType previewImage { url altText width height }
        ... on MediaImage { image { url altText width height } }
        ... on Video { sources { url mimeType format width height } }
        ... on ExternalVideo { embedUrl originUrl host }
        ... on Model3d { sources { url mimeType format filesize } }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
}`);
export const PRODUCT_VARIANT_QUERY =
  parse(`query ProductVariantByOptions($handle: String!, $selectedOptions: [SelectedOptionInput!]!, $countryCode: CountryCode!) @inContext(country: $countryCode) {
  product(handle: $handle) {
    variantBySelectedOptions(selectedOptions: $selectedOptions) { ${PRODUCT_VARIANT_FIELDS} }
  }
}`);
export const PRODUCT_VARIANT_AVAILABILITY_QUERY = parse(`query ProductVariantAvailability($id: ID!, $countryCode: CountryCode!) @inContext(country: $countryCode) {
  node(id: $id) { ... on ProductVariant { id title availableForSale price { amount currencyCode } product { title } } }
}`);
export const COLLECTIONS_QUERY = parse(`query Collections($first: Int!, $after: String) {
  collections(first: $first, after: $after) { nodes { id handle title description image { url altText width height } } pageInfo { hasNextPage endCursor } }
}`);
export const COLLECTION_QUERY = parse(`query Collection($handle: String!, $first: Int!, $after: String, $countryCode: CountryCode!) @inContext(country: $countryCode) {
  collection(handle: $handle) {
    id handle title description image { url altText width height }
    products(first: $first, after: $after) {
      nodes {
        id handle title tags
        priceRange { maxVariantPrice { amount currencyCode } }
        featuredImage { url altText width height }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
}`);
const CART_LINE_FIELDS = `id quantity attributes { key value } sellingPlanAllocation { sellingPlan { id } }
  merchandise { ... on ProductVariant { id title sku availableForSale image { url altText width height }
    price { amount currencyCode } selectedOptions { name value }
    product { id handle title featuredImage { url altText width height } }
  } }
  cost { amountPerQuantity { amount currencyCode } subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } }`;
const CART_FIELDS = `id checkoutUrl totalQuantity buyerIdentity { countryCode email customer { id } }
  cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } totalTaxAmount { amount currencyCode } }
  lines(first: 250) { nodes { ${CART_LINE_FIELDS} } pageInfo { hasNextPage endCursor } }`;
const CART_RESULT = `cart { ${CART_FIELDS} } userErrors { field message code } warnings { code message target }`;
export const CART_QUERY = parse(`query Cart($id: ID!) { cart(id: $id) { ${CART_FIELDS} } }`);
export const CART_MORE_LINES = parse(`query CartMoreLines($id: ID!, $after: String!) {
  cart(id: $id) { lines(first: 250, after: $after) { nodes { ${CART_LINE_FIELDS} } pageInfo { hasNextPage endCursor } } }
}`);
export const CART_CREATE = parse(`mutation CartCreate($input: CartInput!) { cartCreate(input: $input) { ${CART_RESULT} } }`);
export const CART_LINES_ADD = parse(`mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $cartId, lines: $lines) { ${CART_RESULT} } }`);
export const CART_LINES_UPDATE = parse(`mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $cartId, lines: $lines) { ${CART_RESULT} } }`);
export const CART_LINES_REMOVE = parse(`mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) { cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { ${CART_RESULT} } }`);
export const CART_BUYER_UPDATE = parse(`mutation CartBuyerUpdate($cartId: ID!, $buyerIdentity: CartBuyerIdentityInput!) { cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity) { ${CART_RESULT} } }`);
export const CUSTOMER_CART_QUERY = parse(`query CustomerCart($namespace: String!, $key: String!) {
  customer { id metafield(namespace: $namespace, key: $key) { value compareDigest } }
}`);
export const CUSTOMER_CART_SET = parse(`mutation CustomerCartSet($metafields: [MetafieldsSetInput!]!) {
  metafieldsSet(metafields: $metafields) { metafields { compareDigest } userErrors { code message } }
}`);

/** <============================= Store-front API =============================> */

export const CUSTOMER_PROFILE_QUERY = parse(
  `query CustomerProfile { customer { id emailAddress { emailAddress } firstName lastName phoneNumber { phoneNumber } defaultAddress { id firstName lastName address1 address2 city zoneCode province countryCode country zip phoneNumber } } }`,
);
export const CUSTOMER_UPDATE_MUTATION = parse(`mutation CustomerUpdate($input: CustomerUpdateInput!) {
  customerUpdate(input: $input) {
    customer { id firstName lastName }
    userErrors { field message code }
  }
}`);
export const CUSTOMER_ADDRESS_UPDATE_MUTATION =
  parse(`mutation CustomerAddressUpdate($addressId: ID!, $address: CustomerAddressInput!) {
  customerAddressUpdate(addressId: $addressId, address: $address) {
    customerAddress { id firstName lastName address1 address2 city zoneCode province countryCode country zip phoneNumber }
    userErrors { field message code }
  }
}`);
export const CUSTOMER_ADDRESS_CREATE_MUTATION =
  parse(`mutation CustomerAddressCreate($address: CustomerAddressInput!, $defaultAddress: Boolean) {
  customerAddressCreate(address: $address, defaultAddress: $defaultAddress) {
    customerAddress { id firstName lastName address1 address2 city zoneCode province countryCode country zip phoneNumber }
    userErrors { field message code }
  }
}`);
export const CUSTOMER_ORDERS_QUERY = parse(
  `query CustomerOrders($first: Int!, $after: String) { customer { orders(first: $first, after: $after, sortKey: PROCESSED_AT, reverse: true) { nodes { id name number processedAt financialStatus fulfillmentStatus totalPrice { amount currencyCode } } pageInfo { hasNextPage endCursor } } } }`,
);
const CUSTOMER_ORDER_LINE_ITEM_FIELDS = `nodes {
  id name variantTitle variantOptions { name value } quantity sku
  image { url altText }
  price { amount currencyCode }
  totalPrice { amount currencyCode }
  totalDiscount { amount currencyCode }
} pageInfo { hasNextPage endCursor }`;
const CUSTOMER_ORDER_FULFILLMENT_FIELDS = `nodes {
  id createdAt status latestShipmentStatus estimatedDeliveryAt
  trackingInformation { company number url }
} pageInfo { hasNextPage endCursor }`;
export const CUSTOMER_ORDER_QUERY = parse(`query CustomerOrder($id: ID!, $first: Int!) {
  order(id: $id) {
    id name number processedAt financialStatus fulfillmentStatus totalPrice { amount currencyCode }
    confirmationNumber cancelledAt cancelReason
    subtotal { amount currencyCode }
    totalShipping { amount currencyCode }
    totalTax { amount currencyCode }
    totalRefunded { amount currencyCode }
    shippingAddress { firstName lastName company address1 address2 city zoneCode province countryCode country zip }
    lineItems(first: $first) { ${CUSTOMER_ORDER_LINE_ITEM_FIELDS} }
    fulfillments(first: $first) { ${CUSTOMER_ORDER_FULFILLMENT_FIELDS} }
  }
}`);
export const CUSTOMER_ORDER_MORE_LINE_ITEMS_QUERY = parse(`query CustomerOrderMoreLineItems($id: ID!, $first: Int!, $after: String!) {
  order(id: $id) { lineItems(first: $first, after: $after) { ${CUSTOMER_ORDER_LINE_ITEM_FIELDS} } }
}`);
export const CUSTOMER_ORDER_MORE_FULFILLMENTS_QUERY = parse(`query CustomerOrderMoreFulfillments($id: ID!, $first: Int!, $after: String!) {
  order(id: $id) { fulfillments(first: $first, after: $after) { ${CUSTOMER_ORDER_FULFILLMENT_FIELDS} } }
}`);
export const CUSTOMER_ADDRESSES_QUERY = parse(
  `query CustomerAddresses($first: Int!, $after: String) { customer { addresses(first: $first, after: $after) { nodes { id firstName lastName address1 address2 city zoneCode province countryCode country zip phoneNumber } pageInfo { hasNextPage endCursor } } } }`,
);
