import Image from "next/image";
import type { CommerceProduct } from "@/modules/commerce/shopify/shared/types";

function formatPrice(amount: string, currencyCode: string) {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount)) return `${amount} ${currencyCode}`;
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: currencyCode }).format(numericAmount);
  } catch {
    return `${amount} ${currencyCode}`;
  }
}

function productPriceLabel(product: CommerceProduct) {
  const { minVariantPrice, maxVariantPrice } = product.priceRange;
  const hasPriceRange =
    minVariantPrice.currencyCode !== maxVariantPrice.currencyCode ||
    Number(minVariantPrice.amount) !== Number(maxVariantPrice.amount);

  return `${hasPriceRange ? "From " : ""}${formatPrice(minVariantPrice.amount, minVariantPrice.currencyCode)}`;
}

type ProductSearchSuggestionsProps = {
  listId: string;
  query: string;
  products: CommerceProduct[];
  activeIndex: number;
  isLoading: boolean;
  error: string | null;
  onSelect: (product: CommerceProduct) => void;
  onHighlight: (index: number) => void;
  onRetry: () => void;
};

export function ProductSearchSuggestions({ listId, query, products, activeIndex, isLoading, error, onSelect, onHighlight, onRetry }: ProductSearchSuggestionsProps) {
  const trimmedQuery = query.trim();

  return (
    <div id={listId} className="max-h-[min(70vh,28rem)] overflow-y-auto">
      {trimmedQuery.length < 2 ? (
        <p className="px-4 py-3 text-sm text-slate-500" role="status">Type at least 2 characters to search.</p>
      ) : isLoading ? (
        <p className="px-4 py-3 text-sm text-slate-500" role="status">Searching products…</p>
      ) : error ? (
        <div className="flex items-center justify-between gap-3 px-4 py-3" role="alert">
          <p className="text-sm text-red-700">{error}</p>
          <button type="button" onClick={onRetry} className="shrink-0 text-sm font-semibold text-red-700 underline underline-offset-2">Try again</button>
        </div>
      ) : products.length === 0 ? (
        <p className="px-4 py-3 text-sm text-slate-500" role="status">No products found. Try another search.</p>
      ) : (
        <div role="listbox" aria-label="Product suggestions">
          {products.map((product, index) => (
            <button
              key={product.id}
              id={`${listId}-option-${index}`}
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              onMouseEnter={() => onHighlight(index)}
              onClick={() => onSelect(product)}
              className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition ${index === activeIndex ? "bg-red-50" : "hover:bg-slate-50"}`}
            >
              <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-slate-50">
                {product.featuredImage ? (
                  <Image src={product.featuredImage.url} alt="" fill unoptimized sizes="48px" className="object-contain p-1" />
                ) : (
                  <span className="grid size-full place-items-center text-[10px] text-slate-400">No image</span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block line-clamp-2 text-sm font-semibold text-slate-900">{product.title}</span>
                <span className="mt-0.5 block text-xs font-bold text-slate-600">{productPriceLabel(product)}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
