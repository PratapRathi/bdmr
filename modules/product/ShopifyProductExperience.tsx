"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { commerceQueries } from "@/modules/commerce/shopify/client/queries";
import type { CommerceProductDetail, CommerceProductVariant, Money } from "@/modules/commerce/shopify/shared/types";
import { ProductPurchasePanel } from "@/modules/product/ui/ProductPurchasePanel";
import { ShopifyProductMediaGallery } from "@/modules/product/ui/ShopifyProductMediaGallery";
import { useProductPurchase } from "@/modules/product/hooks/use-product-purchase";
import { hasOnlyShopifyDefaultVariant } from "@/modules/product/lib/default-variant";

function formatPrice(money: Money) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: money.currencyCode }).format(Number(money.amount));
}

function initialOptionValues(product: CommerceProductDetail) {
  return Object.fromEntries(product.options.map((option) => {
    const selected = product.selectedVariant?.selectedOptions.find((item) => item.name === option.name)?.value;
    return [option.name, selected ?? option.optionValues[0]?.name ?? ""];
  }));
}

function sameOptions(left: Array<{ name: string; value: string }>, right: Array<{ name: string; value: string }>) {
  return left.length === right.length && left.every((option, index) => option.name === right[index]?.name && option.value === right[index]?.value);
}

function selectedOptionsFromValues(product: CommerceProductDetail, values: Record<string, string>) {
  return product.options.map((option) => ({ name: option.name, value: values[option.name] ?? "" }));
}

function ProductOptionPicker({
  option,
  value,
  onSelect,
}: {
  option: CommerceProductDetail["options"][number];
  value: string;
  onSelect: (value: string) => void;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-bold text-slate-800">{option.name}: <span className="font-medium text-slate-500">{value}</span></legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={option.name}>
        {option.optionValues.map((optionValue) => {
          const selected = optionValue.name === value;
          const imageUrl = optionValue.swatch?.image?.url;
          const color = optionValue.swatch?.color;
          return (
            <button
              key={optionValue.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${option.name}: ${optionValue.name}`}
              title={optionValue.name}
              onClick={() => onSelect(optionValue.name)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3 text-sm font-semibold transition ${selected ? "border-red-600 bg-red-50 text-red-800 ring-2 ring-red-600/15" : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"}`}
            >
              {imageUrl ? (
                // Shopify swatch images are external URLs; the adjacent text remains the accessible label.
                <Image src={imageUrl} alt="" width={28} height={28} unoptimized className="size-7 rounded-full border border-black/10 object-cover" />
              ) : color ? (
                <span aria-hidden="true" className="size-7 rounded-full border border-black/10" style={{ backgroundColor: color }} />
              ) : null}
              {optionValue.name}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function ShopifyProductExperience({ product, countryCode }: { product: CommerceProductDetail; countryCode: string }) {
  const [optionValues, setOptionValues] = useState<Record<string, string>>(() => initialOptionValues(product));
  const initialOptions = useMemo(() => selectedOptionsFromValues(product, initialOptionValues(product)), [product]);
  const selectedOptions = useMemo(() => selectedOptionsFromValues(product, optionValues), [optionValues, product]);
  const hasChangedSelection = !sameOptions(selectedOptions, initialOptions);
  const variantQuery = useQuery(commerceQueries.productVariant(product.handle, selectedOptions, countryCode, hasChangedSelection));
  const resolvingVariant = hasChangedSelection && variantQuery.isFetching;
  const selectedVariant: CommerceProductVariant | null = hasChangedSelection
    ? (resolvingVariant ? null : variantQuery.data ?? null)
    : product.selectedVariant;

  const canPurchase = Boolean(
    selectedVariant &&
    selectedVariant.availableForSale &&
    !product.requiresSellingPlan &&
    !selectedVariant.requiresComponents &&
    !resolvingVariant,
  );
  let disabledReason: string | null = null;
  if (resolvingVariant) {
    disabledReason = "Checking this option combination…";
  } else if (product.requiresSellingPlan) {
    disabledReason = "This product requires a selling plan that is not available here.";
  } else if (!selectedVariant) {
    disabledReason = hasChangedSelection ? "This option combination is not available." : "No purchasable variant is available.";
  } else if (selectedVariant.requiresComponents) {
    disabledReason = "This product must be purchased with its required bundle components.";
  } else if (!selectedVariant.availableForSale) {
    disabledReason = "This variant is currently unavailable.";
  }
  const purchase = useProductPurchase(canPurchase ? selectedVariant?.id : undefined, canPurchase);

  const price = selectedVariant?.price;
  const compareAtPrice = selectedVariant?.compareAtPrice;
  const showCompareAtPrice = price && compareAtPrice && Number(compareAtPrice.amount) > Number(price.amount);
  const displayRange = !selectedVariant && !hasChangedSelection && !resolvingVariant;
  const minPrice = product.priceRange.minVariantPrice;
  const maxPrice = product.priceRange.maxVariantPrice;
  const priceIsRange = minPrice.amount !== maxPrice.amount || minPrice.currencyCode !== maxPrice.currencyCode;
  const hasOnlyDefaultVariant = hasOnlyShopifyDefaultVariant(product.options);

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-5 sm:px-8 sm:py-9 lg:grid-cols-[1.05fr_.95fr] lg:gap-12">
      <ShopifyProductMediaGallery product={product} countryCode={countryCode} variantImage={selectedVariant?.image ?? null} />
      <div className="flex flex-col justify-center py-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-red-700">
          <span>{product.vendor || "BDMR"}</span>
          {product.productType && <><span aria-hidden="true">/</span><span className="text-slate-500">{product.productType}</span></>}
        </div>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">{product.title}</h1>
        <div className="mt-6">
          <div className="flex flex-wrap items-baseline gap-3">
            {resolvingVariant ? (
              <p className="text-2xl font-black text-slate-500" aria-live="polite">Checking price…</p>
            ) : price ? (
              <>
                <p className="text-2xl font-black sm:text-3xl">{formatPrice(price)}</p>
                {showCompareAtPrice && <p className="text-base font-semibold text-slate-400 line-through">{formatPrice(compareAtPrice)}</p>}
              </>
            ) : displayRange ? (
              <p className="text-2xl font-black sm:text-3xl">{priceIsRange ? `From ${formatPrice(minPrice)}` : formatPrice(maxPrice)}</p>
            ) : (
              <p className="text-2xl font-black text-slate-500 sm:text-3xl">Unavailable</p>
            )}
          </div>
          {selectedVariant && !hasOnlyDefaultVariant && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
              <span className={selectedVariant.availableForSale ? "font-semibold text-emerald-700" : "font-semibold text-slate-500"}>
                {selectedVariant.availableForSale ? "Available" : "Currently unavailable"}
              </span>
              {selectedVariant.sku && <span>SKU: {selectedVariant.sku}</span>}
            </div>
          )}
        </div>

        {product.options.length > 0 && !hasOnlyDefaultVariant && (
          <div className="mt-6 grid gap-5">
            {product.options.map((option) => (
              <ProductOptionPicker
                key={option.name}
                option={option}
                value={optionValues[option.name] ?? ""}
                onSelect={(value) => setOptionValues((current) => ({ ...current, [option.name]: value }))}
              />
            ))}
          </div>
        )}
        {hasChangedSelection && variantQuery.isError && <p className="mt-3 text-sm text-red-600" role="alert">Selected options could not be checked. Please try again.</p>}
        <div className="mt-6">
          <ProductPurchasePanel
            {...purchase}
            disabledReason={disabledReason}
            unavailableAtLocation={Boolean(selectedVariant && !selectedVariant.availableForSale)}
            purchaseNote="Price and availability are confirmed before an order is placed."
          />
        </div>
      </div>
    </div>
  );
}
