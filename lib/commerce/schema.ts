/**
 * Zoho Commerce transport shapes used by the future commerce adapter.
 * Keep IDs opaque: Zoho documents them as strings in some endpoints and
 * numbers in others.
 */
export type ZohoCommerceId = string | number;
export type ZohoCommerceAmount = string | number;

export type ZohoCommerceApiError = {
  code?: number | string;
  message?: string;
};

export type ZohoCommerceApiEnvelope<TPayload> = {
  code?: number;
  message?: string;
  status_code?: string;
  status_message?: string;
  payload?: TPayload;
  error?: ZohoCommerceApiError;
  api_kind?: string;
};

export type ZohoCommerceImage = {
  id?: ZohoCommerceId;
  document_id?: ZohoCommerceId;
  name?: string;
  title?: string;
  url?: string;
  alternate_text?: string;
  alter_text?: string;
  is_featured?: boolean;
  is_placeholder_image?: boolean;
  order?: number;
  attachment_order?: number;
};

export type ZohoCommerceAttributeOption = {
  id?: ZohoCommerceId;
  name?: string;
  value?: string;
  data?: string;
};

export type ZohoCommerceAttribute = {
  id?: ZohoCommerceId;
  attribute_id?: ZohoCommerceId;
  name?: string;
  attribute_name?: string;
  type?: string;
  options?: ZohoCommerceAttributeOption[];
};

export type ZohoCommerceCustomField = {
  customfield_id?: ZohoCommerceId;
  field_id?: ZohoCommerceId;
  label?: string;
  data_type?: string;
  value?: string | number | boolean | string[];
  values?: string[];
  options?: ZohoCommerceAttributeOption[];
  display_value?: string;
  field_type?: string;
  is_mandatory?: boolean;
  edit_on_store?: boolean;
};

export type ZohoCommercePackageDetails = {
  weight?: ZohoCommerceAmount;
  width?: ZohoCommerceAmount;
  height?: ZohoCommerceAmount;
  length?: ZohoCommerceAmount;
  weight_unit?: string;
  dimension_unit?: string;
};

export type ZohoCommerceVariant = {
  variant_id: ZohoCommerceId;
  product_id?: ZohoCommerceId;
  name?: string;
  rate?: ZohoCommerceAmount;
  selling_price?: ZohoCommerceAmount;
  label_rate?: ZohoCommerceAmount;
  label_price?: ZohoCommerceAmount;
  sku?: string;
  ean?: string;
  upc?: string;
  isbn?: string;
  part_number?: string;
  mpn?: string;
  status?: string;
  actual_available_stock?: ZohoCommerceAmount;
  available_stock?: ZohoCommerceAmount;
  is_out_of_stock?: boolean;
  is_returnable?: boolean;
  attribute_option_name1?: string;
  attribute_option_name2?: string;
  attribute_option_name3?: string;
  attributes?: ZohoCommerceAttributeOption[];
  options?: ZohoCommerceAttributeOption[];
  custom_fields?: ZohoCommerceCustomField[];
  images?: ZohoCommerceImage[];
  package_details?: ZohoCommercePackageDetails;
};

export type ZohoCommerceSeo = {
  title?: string;
  keyword?: string;
  description?: string;
};

export type ZohoCommerceProduct = {
  product_id: ZohoCommerceId;
  name: string;
  product_type?: string;
  brand?: string;
  manufacturer?: string;
  product_description?: string;
  product_short_description?: string;
  description?: string;
  short_description?: string;
  url?: string;
  handle?: string;
  category_id?: ZohoCommerceId;
  category_name?: string;
  variant_type?: string;
  is_returnable?: boolean | string;
  show_in_storefront?: boolean | string;
  is_out_of_stock?: boolean;
  on_sale?: boolean;
  has_variants?: boolean;
  has_variant_price?: boolean;
  tags?: string[];
  seo?: ZohoCommerceSeo;
  seo_title?: string;
  seo_keyword?: string;
  seo_description?: string;
  attributes?: ZohoCommerceAttribute[];
  variants?: ZohoCommerceVariant[];
  images?: ZohoCommerceImage[];
  documents?: ZohoCommerceImage[];
  created_time?: string;
  last_modified_time?: string;
};

export type ZohoCommerceCategory = {
  category_id: ZohoCommerceId;
  name: string;
  url?: string;
  description?: string;
  visibility?: boolean;
  show_in_menu?: boolean;
  sibling_order?: number;
  parent_category_id?: ZohoCommerceId;
  depth?: number;
  documents?: ZohoCommerceImage[];
  seo_title?: string;
  seo_keyword?: string;
  seo_description?: string;
};

/** Zoho portal and checkout endpoints expose slightly different address keys. */
export type ZohoCommerceAddress = {
  address_id?: ZohoCommerceId;
  attention?: string;
  first_name?: string;
  last_name?: string;
  email_address?: string;
  address?: string;
  street2?: string;
  city?: string;
  state?: string;
  state_code?: string;
  postal_code?: string;
  zip?: string | number;
  country?: string;
  country_code?: string;
  phone?: string;
  telephone?: string;
  fax?: string;
  same_billing_address?: boolean;
};

export type ZohoCommerceContactPerson = {
  contact_person_id?: ZohoCommerceId;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  designation?: string;
  department?: string;
  is_primary_contact?: boolean;
};

export type ZohoCommerceCustomer = {
  contact_id?: ZohoCommerceId;
  contact_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  email_address?: string;
  phone?: string;
  mobile?: string;
  company_name?: string;
  status?: string;
  contact_type?: string;
  currency_code?: string;
  is_portal_enabled?: boolean;
  gst_no?: string;
  gst_treatment?: string;
  shipping_address?: ZohoCommerceAddress;
  billing_address?: ZohoCommerceAddress;
  addresses?: ZohoCommerceAddress[];
  contact_persons?: ZohoCommerceContactPerson[];
};

export type ZohoCommerceUserProfile = {
  email_address?: string;
  first_name?: string;
  last_name?: string;
  zuid?: string;
  status?: number;
  receive_promotional_emails?: number | boolean;
};

export type ZohoCommerceUserProfileResponse = ZohoCommerceApiEnvelope<{
  profile?: ZohoCommerceUserProfile;
  contact_person_details?: ZohoCommerceContactPerson;
  contacts_zos_response?: {
    code?: number;
    contact?: ZohoCommerceCustomer;
  };
}>;

export type ZohoCommerceCartItem = {
  product_id?: ZohoCommerceId;
  variant_id: ZohoCommerceId;
  quantity: number;
  name?: string;
  description?: string;
  category?: string;
  sku?: string;
  selling_price?: ZohoCommerceAmount;
  label_price?: ZohoCommerceAmount;
  total_price?: ZohoCommerceAmount;
  approximate_total?: ZohoCommerceAmount;
  approximate_total_formatted?: string;
  discount_amount?: ZohoCommerceAmount;
  stock_available?: ZohoCommerceAmount;
  is_out_of_stock?: boolean;
  is_returnable?: boolean;
  options?: ZohoCommerceAttributeOption[];
  images?: ZohoCommerceImage[];
  documents?: ZohoCommerceImage[];
  custom_fields?: ZohoCommerceCustomField[];
};

/** Storefront API request body for adding one catalog variant to a cart. */
export type ZohoCommerceAddToCartRequest = {
  product_variant_id: ZohoCommerceId;
  quantity: number;
  cart_id?: string;
  custom_fields?: ZohoCommerceCustomField[];
};

export type ZohoCommerceCart = {
  cart_id: string;
  code?: string;
  symbol?: string;
  symbol_formatted?: string;
  code_on_left?: boolean;
  symbol_on_left?: boolean;
  format?: string;
  message?: string;
  count?: number;
  sub_total?: ZohoCommerceAmount;
  sub_total_formatted?: string;
  total_price?: ZohoCommerceAmount;
  checkout_url?: string;
  total_price_formatted?: string;
  items?: ZohoCommerceCartItem[];
};

export type ZohoCommerceCartResponse = ZohoCommerceApiEnvelope<ZohoCommerceCart>;

export type ZohoCommercePageContext = {
  page?: number;
  per_page?: number;
  has_more_page?: boolean;
};

/** Optional crosswalk fields for current local presentation records. */
export type ZohoCommerceRecordReference = {
  product_id?: ZohoCommerceId;
  variant_id?: ZohoCommerceId;
  category_id?: ZohoCommerceId;
};
