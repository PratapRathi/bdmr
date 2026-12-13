import { MAIN_MENU } from "@/modules/commerce/shopify";

export { cn } from "cn";

export function getCategorySlugFromUrl(data: MAIN_MENU): MAIN_MENU {
  return {
    ...data,
    items: data.items.map((category) => ({
      ...category,
      url: category.url.split("/").at(-1) ?? "",
      items: category.items.map((subCategory) => ({
        ...subCategory,
        url: subCategory.url.split("/").at(-1) ?? "",
      })),
    })),
  };
}
