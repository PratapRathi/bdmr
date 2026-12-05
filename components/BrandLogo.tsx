import { BRAND_DETAILS } from "@/modules/commerce/shopify";
import Image from "next/image";
import Link from "next/link";

export async function BrandLogo({brandDetails, className = "" }: { brandDetails: BRAND_DETAILS | null, className?: string }) {
  return (
    <Link href="/" aria-label="BDMR home" className={"inline-flex shrink-0 items-center " + className}>
      <span className="inline-flex size-14 items-center justify-center rounded-2xl p-1 shadow-sm sm:size-16">
        <Image src={brandDetails?.brand.logo?.image.url || ""} alt="BDMR Cricket Gear" width={1024} height={1024} priority className="size-full rounded-xl object-contain" />
      </span>
    </Link>
  );
}
