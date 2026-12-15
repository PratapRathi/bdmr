export type Money = { amount: string; currencyCode: string };
export type CommerceImage = { url: string; altText: string | null; width: number | null; height: number | null };
export type CommerceVariant = {
  id: string;
  title: string;
  sku: string | null;
  availableForSale: boolean;
  price: Money;
  selectedOptions: Array<{ name: string; value: string }>;
};
export type CommerceProductVariant = CommerceVariant & {
  compareAtPrice: Money | null;
  image: CommerceImage | null;
  requiresComponents: boolean;
};
export type CommerceVariantAvailability = Pick<CommerceVariant, "id" | "title" | "availableForSale" | "price"> & {
  productTitle: string;
};
export type CommerceProductOptionValue = {
  id: string;
  name: string;
  swatch: { color: string | null; image: CommerceImage | null } | null;
};
export type CommerceProductOption = {
  name: string;
  optionValues: CommerceProductOptionValue[];
};
export type CommerceProductMetafield = {
  namespace: string;
  key: string;
  type: string;
  value: string;
};
type CommerceMediaBase = {
  id: string;
  alt: string | null;
  previewImage: CommerceImage | null;
};
export type CommerceProductMedia =
  | (CommerceMediaBase & { mediaContentType: "IMAGE"; image: CommerceImage | null })
  | (CommerceMediaBase & {
      mediaContentType: "VIDEO";
      sources: Array<{ url: string; mimeType: string | null; format: string; width: number; height: number }>;
    })
  | (CommerceMediaBase & { mediaContentType: "EXTERNAL_VIDEO"; embedUrl: string; originUrl: string; host: string })
  | (CommerceMediaBase & {
      mediaContentType: "MODEL_3D";
      sources: Array<{ url: string; mimeType: string | null; format: string; filesize: number }>;
    });
export type CommerceProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  vendor: string;
  productType: string;
  availableForSale: boolean;
  featuredImage: CommerceImage | null;
  images: CommerceImage[];
  priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
  variants: CommerceVariant[];
  tags: string[];
};
export type CommerceProductDetail = {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  vendor: string;
  productType: string;
  availableForSale: boolean;
  requiresSellingPlan: boolean;
  featuredImage: CommerceImage | null;
  priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
  media: CommerceProductMedia[];
  mediaPageInfo: PageInfo;
  options: CommerceProductOption[];
  metafields: CommerceProductMetafield[];
  selectedVariant: CommerceProductVariant | null;
  seo: { title: string | null; description: string | null };
  tags: string[];
};
export type CommerceCollectionProduct = Pick<CommerceProduct, "id" | "handle" | "title" | "tags" | "featuredImage"> & {
  priceRange: { maxVariantPrice: Money };
};
export type PageInfo = { hasNextPage: boolean; endCursor: string | null };
export type CommerceCollection = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: CommerceImage | null;
  products: CommerceCollectionProduct[];
  productsPageInfo: PageInfo;
};
export type CartLineInput = { merchandiseId: string; quantity: number; attributes?: Array<{ key: string; value: string }>; sellingPlanId?: string | null };
export type CartBuyerInput = { customerAccessToken?: string | null; email?: string | null; countryCode?: string | null };
export type CartWarning = { code: string; message: string; target?: string | null };
export type CommerceCartLine = {
  attributes: Array<{ key: string; value: string }>;
  id: string;
  quantity: number;
  sellingPlanId: string | null;
  merchandise: CommerceVariant & { image: CommerceImage | null; product: Pick<CommerceProduct, "id" | "handle" | "title" | "featuredImage"> };
  cost: { amountPerQuantity: Money; subtotalAmount: Money; totalAmount: Money };
};
export type CommerceCart = {
  id: string;
  checkoutUrl: string;
  buyerIdentity: { countryCode: string | null; email: string | null; customer: { id: string } | null };
  warnings: CartWarning[];
  totalQuantity: number;
  cost: { subtotalAmount: Money; totalAmount: Money; totalTaxAmount: Money | null };
  lines: CommerceCartLine[];
};
export type CartSnapshot = {
  cart: Omit<CommerceCart, "id" | "checkoutUrl" | "buyerIdentity"> | null;
  owner: "guest" | "customer";
  notices: string[];
  checkoutUrl?: string;
};
export type CartAction =
  | { action: "load"; legacyCartId?: string }
  | { action: "add"; variantId: string; quantity: number }
  | { action: "update"; lineId: string; quantity: number }
  | { action: "remove"; lineId: string }
  | { action: "checkout" };
export type CustomerAddress = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  address1: string;
  address2: string | null;
  city: string;
  zoneCode: string | null;
  province: string;
  countryCode: string;
  country: string;
  zip: string;
  phoneNumber: string | null;
};
export type CustomerProfile = {
  id: string;
  emailAddress: string;
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  defaultAddress: CustomerAddress | null;
};
export type CustomerProfileUpdateInput = {
  firstName: string;
  lastName: string;
  addressId: string | null;
  address: {
    address1: string;
    address2: string;
    city: string;
    zoneCode: string;
    countryCode: string;
    zip: string;
    phoneNumber: string;
  };
};
export type CustomerProfileFieldError = { field: string[] | null; message: string; code?: string };
export type CustomerOrder = {
  id: string;
  name: string;
  number: number;
  processedAt: string;
  financialStatus: string | null;
  fulfillmentStatus: string | null;
  totalPrice: Money;
};
export type CustomerOrderLineItem = {
  id: string;
  name: string;
  variantTitle: string | null;
  variantOptions: Array<{ name: string; value: string }> | null;
  quantity: number;
  sku: string | null;
  image: { url: string; altText: string | null } | null;
  price: Money | null;
  totalPrice: Money | null;
  totalDiscount: Money;
};
export type CustomerOrderAddress = {
  firstName: string | null;
  lastName: string | null;
  company: string | null;
  address1: string | null;
  address2: string | null;
  city: string | null;
  zoneCode: string | null;
  province: string | null;
  countryCode: string | null;
  country: string | null;
  zip: string | null;
};
export type CustomerOrderFulfillment = {
  id: string;
  createdAt: string;
  status: string | null;
  latestShipmentStatus: string | null;
  estimatedDeliveryAt: string | null;
  trackingInformation: Array<{ company: string | null; number: string | null; url: string | null }>;
};
export type CustomerOrderDetail = CustomerOrder & {
  confirmationNumber: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  subtotal: Money | null;
  totalShipping: Money | null;
  totalTax: Money | null;
  totalRefunded: Money;
  shippingAddress: CustomerOrderAddress | null;
  lineItems: CustomerOrderLineItem[];
  fulfillments: CustomerOrderFulfillment[];
};
export type Connection<T> = { nodes: T[]; pageInfo: PageInfo };
export type CommerceRecordReference = { productId?: string; variantId?: string; categoryId?: string };

/** <============================= API Response Types =============================> */
export interface MAIN_MENU {
  title: string;
  items: {
    title: string;
    url: string;
    resource: { image: { url: string } | null };
    items: { title: string; url: string }[];
  }[];
}

export interface BRAND_DETAILS {
    name: string;
    brand: {
      logo: {
        image: {
          url: string;
        };
      };
    };
}
