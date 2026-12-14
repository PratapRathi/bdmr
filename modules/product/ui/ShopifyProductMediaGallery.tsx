"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Film, Image as ImageIcon, LoaderCircle, Box } from "lucide-react";
import { Button } from "@/components/ui/button";
import { commerceApi } from "@/modules/commerce/shopify/client/api";
import { commerceKeys } from "@/lib/tanstack/query-keys";
import type { CommerceImage, CommerceProductDetail, CommerceProductMedia } from "@/modules/commerce/shopify/shared/types";
import { ShopifyProductModelViewer } from "@/modules/product/ui/ShopifyProductModelViewer";

function MediaPreview({ media, title }: { media: CommerceProductMedia; title: string }) {
  const image = media.previewImage ?? (media.mediaContentType === "IMAGE" ? media.image : null);
  if (image) {
    return <Image src={image.url} alt={image.altText || media.alt || title} fill unoptimized sizes="88px" className="object-cover" />;
  }
  const Icon = media.mediaContentType === "MODEL_3D" ? Box : media.mediaContentType === "IMAGE" ? ImageIcon : Film;
  return <Icon aria-hidden="true" className="size-6 text-slate-400" />;
}

function MainMedia({ media, title }: { media: CommerceProductMedia; title: string }) {
  const [failed, setFailed] = useState(false);
  const alt = media.alt || title;
  const preview = media.previewImage;
  const fallback = preview ? (
    <Image src={preview.url} alt={preview.altText || alt} fill unoptimized sizes="(max-width: 1024px) 100vw, 54vw" className="object-contain p-7 sm:p-12" />
  ) : <div className="grid size-full place-items-center text-slate-400">Media preview unavailable</div>;
  switch (media.mediaContentType) {
    case "IMAGE": {
      const image = media.image ?? media.previewImage;
      return image ? (
        <Image src={image.url} alt={image.altText || alt} fill unoptimized priority sizes="(max-width: 1024px) 100vw, 54vw" className="object-contain p-7 sm:p-12" />
      ) : <div className="grid size-full place-items-center text-slate-400">Image unavailable</div>;
    }
    case "VIDEO":
      return media.sources.length && !failed ? (
        <video controls playsInline preload="metadata" poster={media.previewImage?.url} onError={() => setFailed(true)} className="size-full bg-black object-contain">
          {media.sources.map((source) => <source key={`${source.url}:${source.mimeType}`} src={source.url} type={source.mimeType || undefined} />)}
          Your browser does not support product video playback.
        </video>
      ) : fallback;
    case "EXTERNAL_VIDEO":
      return media.embedUrl && !failed ? (
        <iframe
          src={media.embedUrl}
          title={alt}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onError={() => setFailed(true)}
          className="size-full border-0 bg-black"
        />
      ) : fallback;
    case "MODEL_3D":
      return <ShopifyProductModelViewer media={media} alt={alt} />;
  }
}

export function ShopifyProductMediaGallery({ product, countryCode, variantImage }: { product: CommerceProductDetail; countryCode: string; variantImage: CommerceImage | null }) {
  const [manualSelection, setManualSelection] = useState<{ mediaId: string | null; variantImageUrl: string | null }>({ mediaId: null, variantImageUrl: null });
  const mediaQuery = useInfiniteQuery({
    queryKey: commerceKeys.productMedia(product.handle, countryCode),
    queryFn: async ({ pageParam }) => {
      const page = await commerceApi.getProductDetail(product.handle, countryCode, pageParam);
      if (!page) throw new Error("This product's media is no longer available.");
      return page;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.mediaPageInfo.hasNextPage ? lastPage.mediaPageInfo.endCursor : undefined,
    initialData: { pages: [product], pageParams: [undefined] },
  });

  const media = useMemo(() => mediaQuery.data.pages.flatMap((page) => page.media), [mediaQuery.data.pages]);
  const matchingVariantMedia = variantImage
    ? media.find((item) => item.mediaContentType === "IMAGE" && (item.image?.url === variantImage.url || item.previewImage?.url === variantImage.url))
    : null;
  const hasNewVariantImage = Boolean(variantImage && manualSelection.variantImageUrl !== variantImage.url);
  const selectedMediaId = hasNewVariantImage ? matchingVariantMedia?.id ?? "variant-image" : manualSelection.mediaId ?? media[0]?.id ?? null;
  const selectedMedia = selectedMediaId && selectedMediaId !== "variant-image"
    ? media.find((item) => item.id === selectedMediaId) ?? media[0] ?? null
    : null;
  const mainImage = selectedMediaId === "variant-image" ? variantImage : null;

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-linear-to-b from-slate-50 to-white ring-1 ring-slate-200">
        {mainImage ? (
          <Image src={mainImage.url} alt={mainImage.altText || product.title} fill unoptimized priority sizes="(max-width: 1024px) 100vw, 54vw" className="object-contain p-7 sm:p-12" />
        ) : selectedMedia ? (
          <MainMedia key={selectedMedia.id} media={selectedMedia} title={product.title} />
        ) : product.featuredImage ? (
          <Image src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} fill unoptimized priority sizes="(max-width: 1024px) 100vw, 54vw" className="object-contain p-7 sm:p-12" />
        ) : (
          <div className="grid size-full place-items-center text-slate-400">No product media available</div>
        )}
      </div>

      {media.length > 0 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2" aria-label="Product media">
          {media.map((item) => {
            const selected = item.id === selectedMedia?.id;
            const typeLabel = item.mediaContentType === "MODEL_3D" ? "3D model" : item.mediaContentType === "VIDEO" || item.mediaContentType === "EXTERNAL_VIDEO" ? "Video" : "Image";
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`Show ${typeLabel.toLowerCase()} ${item.alt || product.title}`}
                aria-pressed={selected}
                onClick={() => setManualSelection({ mediaId: item.id, variantImageUrl: variantImage?.url ?? null })}
                className={`relative size-20 shrink-0 overflow-hidden rounded-xl border bg-white ${selected ? "border-red-600 ring-2 ring-red-600/20" : "border-slate-200 hover:border-slate-400"}`}
              >
                <MediaPreview media={item} title={product.title} />
                {item.mediaContentType !== "IMAGE" && (
                  <span className="absolute inset-x-0 bottom-0 bg-slate-950/70 px-1 py-0.5 text-[9px] font-bold text-white">{typeLabel}</span>
                )}
              </button>
            );
          })}
          {mediaQuery.hasNextPage && (
            <Button type="button" variant="outline" disabled={mediaQuery.isFetchingNextPage} onClick={() => void mediaQuery.fetchNextPage()} className="h-20 shrink-0 rounded-xl px-3 text-xs">
              {mediaQuery.isFetchingNextPage ? <LoaderCircle className="animate-spin" /> : null}
              {mediaQuery.isFetchingNextPage ? "Loading" : "More media"}
            </Button>
          )}
        </div>
      )}
      {mediaQuery.isError && <p className="mt-2 text-xs text-red-600" role="status">More product media could not be loaded.</p>}
    </div>
  );
}
