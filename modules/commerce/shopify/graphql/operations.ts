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
`)

export const PRODUCTS_QUERY = parse(`query Products($first: Int!, $after: String, $query: String) {
  products(first: $first, after: $after, query: $query) { nodes { ${PRODUCT_FIELDS} } pageInfo { hasNextPage endCursor } }
}`);
export const PRODUCT_QUERY = parse(
  `query Product($handle: String!) { product(handle: $handle) { ${PRODUCT_FIELDS} } }`,
);
const PRODUCT_VARIANT_FIELDS = `
  id title sku availableForSale price { amount currencyCode }
  compareAtPrice { amount currencyCode }
  selectedOptions { name value }
  image { url altText width height }
  requiresComponents
`;
export const PRODUCT_DETAIL_QUERY = parse(`query ProductDetail($handle: String!, $mediaFirst: Int!, $mediaAfter: String) {
  product(handle: $handle) {
    id handle title description descriptionHtml vendor productType availableForSale requiresSellingPlan tags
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
export const PRODUCT_VARIANT_QUERY = parse(`query ProductVariantByOptions($handle: String!, $selectedOptions: [SelectedOptionInput!]!) {
  product(handle: $handle) {
    variantBySelectedOptions(selectedOptions: $selectedOptions) { ${PRODUCT_VARIANT_FIELDS} }
  }
}`);
export const COLLECTIONS_QUERY = parse(`query Collections($first: Int!, $after: String) {
  collections(first: $first, after: $after) { nodes { id handle title description image { url altText width height } } pageInfo { hasNextPage endCursor } }
}`);
export const COLLECTION_QUERY = parse(`query Collection($handle: String!, $first: Int!, $after: String) {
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
export const CART_QUERY = parse(`query Cart($id: ID!) {
  cart(id: $id) { id checkoutUrl totalQuantity cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } totalTaxAmount { amount currencyCode } }
    lines(first: 100) { nodes { id quantity merchandise { ... on ProductVariant { id title sku availableForSale price { amount currencyCode } selectedOptions { name value } product { id handle title featuredImage { url altText width height } } } } cost { amountPerQuantity { amount currencyCode } subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } } } }
  }
}`);
export const CART_CREATE = parse(
  `mutation CartCreate($input: CartInput!) { cartCreate(input: $input) { cart { id checkoutUrl totalQuantity } userErrors { field message } } }`,
);
export const CART_LINES_ADD = parse(
  `mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $cartId, lines: $lines) { cart { id checkoutUrl totalQuantity } userErrors { field message } } }`,
);
export const CART_LINES_UPDATE = parse(
  `mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { id checkoutUrl totalQuantity } userErrors { field message } } }`,
);
export const CART_LINES_REMOVE = parse(
  `mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) { cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { id checkoutUrl totalQuantity } userErrors { field message } } }`,
);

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
export const CUSTOMER_ADDRESS_UPDATE_MUTATION = parse(`mutation CustomerAddressUpdate($addressId: ID!, $address: CustomerAddressInput!) {
  customerAddressUpdate(addressId: $addressId, address: $address) {
    customerAddress { id firstName lastName address1 address2 city zoneCode province countryCode country zip phoneNumber }
    userErrors { field message code }
  }
}`);
export const CUSTOMER_ADDRESS_CREATE_MUTATION = parse(`mutation CustomerAddressCreate($address: CustomerAddressInput!, $defaultAddress: Boolean) {
  customerAddressCreate(address: $address, defaultAddress: $defaultAddress) {
    customerAddress { id firstName lastName address1 address2 city zoneCode province countryCode country zip phoneNumber }
    userErrors { field message code }
  }
}`);
export const CUSTOMER_ORDERS_QUERY = parse(
  `query CustomerOrders($first: Int!, $after: String) { customer { orders(first: $first, after: $after, sortKey: PROCESSED_AT, reverse: true) { nodes { id number processedAt financialStatus fulfillmentStatus totalPrice { amount currencyCode } } pageInfo { hasNextPage endCursor } } } }`,
);
export const CUSTOMER_ADDRESSES_QUERY = parse(
  `query CustomerAddresses($first: Int!, $after: String) { customer { addresses(first: $first, after: $after) { nodes { id firstName lastName address1 address2 city zoneCode province countryCode country zip phoneNumber } pageInfo { hasNextPage endCursor } } } }`,
);
