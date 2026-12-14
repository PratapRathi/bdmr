import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck, Truck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { CommerceProductDetail } from "@/modules/commerce/shopify/shared/types";
import { ShopifyProductExperience } from "@/modules/product/ShopifyProductExperience";
import { sanitizeShopifyDescription } from "@/modules/product/lib/sanitize-shopify-description";

function productMetafieldLabel(key: string) {
  return key.replace(/[_-]+/g, " ").replace(/\b\p{L}/gu, (character) => character.toUpperCase());
}

function productMetafieldValue(type: string, value: string) {
  if (!type.startsWith("list.") && type !== "json" && type !== "rich_text_field") return value;

  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.map((item) => String(item)).join(", ");
    if (type === "rich_text_field" && parsed && typeof parsed === "object") {
      const text = (node: unknown): string => {
        if (!node || typeof node !== "object") return "";
        const record = node as Record<string, unknown>;
        const ownText = typeof record.value === "string" && record.type === "text" ? record.value : "";
        const children = Array.isArray(record.children) ? record.children.map(text).filter(Boolean).join("") : "";
        const content = Array.isArray(record.children) ? children : ownText;
        return record.type === "paragraph" || record.type === "heading" || record.type === "list-item" ? `${content}\n` : content;
      };
      return text(parsed).trim();
    }
    if (type === "json") return JSON.stringify(parsed, null, 2);
  } catch {
    return value;
  }

  return value;
}

export function ShopifyProductDetailsFeature({ product, countryCode }: { product: CommerceProductDetail; countryCode: string }) {
  const safeDescription = sanitizeShopifyDescription(product.descriptionHtml || "");
  return (
    <main>
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8 sm:pt-8">
        <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-700">
          <ArrowLeft size={16} /> Back to shop
        </Link>
      </div>
      <ShopifyProductExperience key={product.id} product={product} countryCode={countryCode} />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-12 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-12">
        <div className="grid grid-cols-3 gap-2 border-t border-slate-200 py-5 text-center text-[11px] font-semibold text-slate-600 sm:text-xs lg:col-start-2">
          <div className="grid justify-items-center gap-2"><ShieldCheck className="text-red-600" size={21} /> BDMR gear</div>
          <div className="grid justify-items-center gap-2"><Truck className="text-red-600" size={21} /> Pan India delivery</div>
          <div className="grid justify-items-center gap-2"><CheckCircle2 className="text-red-600" size={21} /> Order support</div>
        </div>
        <Card className="rounded-2xl border-slate-200 shadow-none lg:col-span-2">
          <CardContent className="p-5 sm:p-7">
            <h2 className="text-xl font-extrabold">About this product</h2>
            {safeDescription ? (
              <div
                className="mt-3 text-sm leading-7 text-slate-600 [&_a]:font-semibold [&_a]:text-red-700 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-slate-300 [&_blockquote]:pl-4 [&_h2]:mb-2 [&_h2]:mt-5 [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:font-bold [&_img]:my-4 [&_img]:h-auto [&_img]:max-w-full [&_li]:ml-5 [&_ol]:list-decimal [&_p]:mb-3 [&_table]:w-full [&_td]:border [&_td]:p-2 [&_th]:border [&_th]:p-2 [&_th]:font-bold [&_ul]:list-disc"
                dangerouslySetInnerHTML={{ __html: safeDescription }}
              />
            ) : (
              <p className="mt-3 leading-7 text-slate-600">{product.description || "Contact BDMR for more information about this product."}</p>
            )}
            <dl className="mt-6 grid gap-3 border-t border-slate-100 pt-5 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-500">Category</dt><dd className="mt-0.5 font-semibold">{product.productType || "Cricket gear"}</dd></div>
              <div><dt className="text-slate-500">Availability</dt><dd className="mt-0.5 font-semibold">Availability varies by selected option.</dd></div>
              <div><dt className="text-slate-500">Brand</dt><dd className="mt-0.5 font-semibold">{product.vendor || "BDMR"}</dd></div>
            </dl>
            {product.metafields.length > 0 && (
              <section className="mt-7 border-t border-slate-100 pt-5" aria-labelledby="product-metafields-heading">
                <h3 id="product-metafields-heading" className="text-lg font-bold">Product details</h3>
                <dl className="mt-3 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                  {product.metafields.map((metafield) => (
                    <div key={`${metafield.namespace}.${metafield.key}`} className="min-w-0">
                      <dt className="text-xs font-medium text-slate-500">{productMetafieldLabel(metafield.key)}</dt>
                      <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold text-slate-800">
                        {productMetafieldValue(metafield.type, metafield.value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
