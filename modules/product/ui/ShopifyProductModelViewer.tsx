"use client";

import Image from "next/image";
import { createElement, useEffect, useState, type ForwardRefExoticComponent, type HTMLAttributes, type RefAttributes } from "react";
import type { CommerceImage, CommerceProductMedia } from "@/modules/commerce/shopify/shared/types";

type ModelViewerProps = HTMLAttributes<HTMLElement> & {
  src: string;
  poster?: string;
  alt: string;
  "camera-controls": boolean;
  "auto-rotate": boolean;
};

const ModelViewerElement = "model-viewer" as unknown as ForwardRefExoticComponent<ModelViewerProps & RefAttributes<HTMLElement>>;

function ModelFallback({ image, alt }: { image: CommerceImage | null; alt: string }) {
  return image ? (
    <Image src={image.url} alt={image.altText || alt} fill unoptimized sizes="(max-width: 1024px) 100vw, 54vw" className="object-contain p-7 sm:p-12" />
  ) : (
    <div className="grid size-full place-items-center text-slate-400">3D preview unavailable</div>
  );
}

export function ShopifyProductModelViewer({ media, alt }: { media: Extract<CommerceProductMedia, { mediaContentType: "MODEL_3D" }>; alt: string }) {
  const [moduleLoaded, setModuleLoaded] = useState(false);
  const [modelFailed, setModelFailed] = useState(false);
  const source = media.sources.find((item) =>
    ["glb", "gltf"].includes(item.format.toLowerCase()) ||
    item.mimeType === "model/gltf-binary" ||
    item.mimeType === "model/gltf+json",
  );
  const preview = media.previewImage;

  useEffect(() => {
    if (!source) return;
    let active = true;
    import("@google/model-viewer")
      .then(() => {
        if (active) setModuleLoaded(true);
      })
      .catch(() => {
        if (active) setModelFailed(true);
      });
    return () => {
      active = false;
    };
  }, [source]);

  if (!source || modelFailed) return <ModelFallback image={preview} alt={alt} />;
  if (!moduleLoaded) return <ModelFallback image={preview} alt={alt} />;

  return createElement(ModelViewerElement, {
    src: source.url,
    poster: preview?.url,
    alt,
    "camera-controls": true,
    "auto-rotate": true,
    onLoad: () => setModelFailed(false),
    onError: () => setModelFailed(true),
    className: "size-full bg-white",
    style: { width: "100%", height: "100%" },
  });
}
