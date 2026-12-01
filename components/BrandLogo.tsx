import Image from "next/image";
import Link from "next/link";

export function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="BDMR home" className={"inline-flex shrink-0 items-center " + className}>
      <span className="inline-flex size-14 items-center justify-center rounded-2xl p-1 shadow-sm sm:size-16">
        <Image src="/logo/logo.webp" alt="BDMR Cricket Gear" width={1024} height={1024} priority className="size-full rounded-xl object-contain" />
      </span>
    </Link>
  );
}
