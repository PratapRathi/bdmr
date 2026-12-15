import type { CommerceProductOption } from "@/modules/commerce/shopify/shared/types";

export function hasOnlyShopifyDefaultVariant(options: CommerceProductOption[]) {
  return options.length === 1
    && options[0].name === "Title"
    && options[0].optionValues.length === 1
    && options[0].optionValues[0]?.name === "Default Title";
}
