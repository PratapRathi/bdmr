import Link from "next/link";
import { Camera, MapPin, Phone } from "lucide-react";
import { companyDetails } from "@/lib/site-data";
import { BrandLogo } from "@/components/BrandLogo";
import { BRAND_DETAILS, MAIN_MENU } from "@/modules/commerce/shopify";

export async function StoreFooter({mainMenu, brandDetails}: {mainMenu: MAIN_MENU | null, brandDetails: BRAND_DETAILS | null}) {
  return (
    <footer className="bg-[#07121d] px-5 pb-24 pt-12 text-white md:px-8 md:pb-10">
      <div className="mx-auto grid max-w-310 gap-9 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1.3fr]">
        <div>
          <BrandLogo brandDetails={brandDetails}/>
          <p className="mt-4 max-w-60 text-sm leading-relaxed text-white/65">
            Cricket equipment crafted in Meerut, for every level of the game.
          </p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-bold">Shop</h2>
          <ul className="space-y-2 text-sm text-white/65">
            {mainMenu?.items.map((category) => (
              <li key={category.title}>
                <Link href={`/shop/${category.url.split("/").at(-1)}`} className="hover:text-white">
                  {category.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-bold">BDMR</h2>
          <ul className="space-y-2 text-sm text-white/65">
            <li>
              <Link href="/about" className="hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-white">
                Cricket Journal
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-bold">Visit or call</h2>
          <p className="flex gap-2 text-sm leading-relaxed text-white/65">
            <MapPin size={17} className="mt-0.5 shrink-0" />
            {companyDetails.address}
          </p>
          <a
            className="mt-3 flex items-center gap-2 text-sm text-white/80 hover:text-white"
            href={`tel:${companyDetails.phoneLink}`}
          >
            <Phone size={15} />
            {companyDetails.phoneDisplay}
          </a>
          <a
            className="mt-4 inline-flex items-center gap-2 text-sm text-white/80 hover:text-white"
            href="https://www.bdmrcricket.com/"
            target="_blank"
            rel="noreferrer"
          >
            <Camera size={16} /> Official website
          </a>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-310 flex-col gap-2 border-t border-white/10 pt-5 text-xs text-white/45 sm:flex-row sm:justify-between">
        <span>© {companyDetails.name}. All rights reserved.</span>
        <span>GST: {companyDetails.gst}</span>
      </div>
    </footer>
  );
}
