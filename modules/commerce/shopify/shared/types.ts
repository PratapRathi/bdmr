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
export type CommerceProductOptionValue = {
  id: string;
  name: string;
  swatch: { color: string | null; image: CommerceImage | null } | null;
};
export type CommerceProductOption = {
  name: string;
  optionValues: CommerceProductOptionValue[];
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
export type CommerceCartLine = {
  id: string;
  quantity: number;
  merchandise: CommerceVariant & { product: Pick<CommerceProduct, "id" | "handle" | "title" | "featuredImage"> };
  cost: { amountPerQuantity: Money; subtotalAmount: Money; totalAmount: Money };
};
export type CommerceCart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: Money; totalAmount: Money; totalTaxAmount: Money | null };
  lines: CommerceCartLine[];
};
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
  number: number;
  processedAt: string;
  financialStatus: string | null;
  fulfillmentStatus: string | null;
  totalPrice: Money;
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
