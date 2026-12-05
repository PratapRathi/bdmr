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
export type CommerceCollection = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: CommerceImage | null;
  products: CommerceProduct[];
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
  province: string;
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
export type CustomerOrder = {
  id: string;
  number: number;
  processedAt: string;
  financialStatus: string | null;
  fulfillmentStatus: string | null;
  totalPrice: Money;
};
export type Connection<T> = { nodes: T[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } };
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
