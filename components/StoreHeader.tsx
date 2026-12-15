import Link from "next/link";
import { Menu } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { CartHeaderFeature } from "@/modules/cart/CartHeaderFeature";
import { ProfileMenuFeature } from "@/modules/auth/ProfileMenuFeature";
import { HeaderProductSearch } from "@/modules/search/HeaderProductSearch";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { BRAND_DETAILS, MAIN_MENU } from "@/modules/commerce/shopify";

export async function StoreHeader({
  mainMenu,
  brandDetails,
}: {
  mainMenu: MAIN_MENU | null;
  brandDetails: BRAND_DETAILS | null;
}) {
  return (
    <header className="relative z-40 border-b border-white/10 bg-[#07121d] text-white">
      <div className="mx-auto flex h-17 max-w-360 items-center justify-between gap-3 px-4 sm:px-8 lg:h-19 lg:gap-5 lg:px-10">
        <BrandLogo className="shrink-0" brandDetails={brandDetails} />
        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          <NavigationMenu align="start" aria-label="Shop categories" className="flex-none">
            <NavigationMenuList className="gap-1">
              <NavigationMenuItem>
                <NavigationMenuTrigger className="bg-transparent px-2.5 text-sm font-semibold text-white hover:bg-white/10 hover:text-red-400 focus:bg-white/10 data-popup-open:bg-white/10 data-popup-open:text-red-400">
                  Shop
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="grid w-[min(760px,calc(100vw-2rem))] grid-cols-2 gap-x-6 gap-y-5 p-5 text-slate-900 sm:grid-cols-3 sm:p-6">
                    {mainMenu?.items?.map((category) => (
                      <section key={category.title}>
                        <NavigationMenuLink
                          render={<Link href={`/shop/${category.url}`} />}
                          className="block p-0 font-bold hover:bg-transparent hover:text-red-600 focus:bg-transparent"
                        >
                          {category.title}
                        </NavigationMenuLink>
                        <ul className="mt-2 space-y-1.5">
                          {category.items.map((subcategory) => (
                            <li key={subcategory.title}>
                              <NavigationMenuLink
                                render={
                                  <Link
                                    href={`/shop/${category.url}?subcategory=${encodeURIComponent(subcategory.url)}`}
                                  />
                                }
                                className="block p-0 text-xs text-slate-600 hover:bg-transparent hover:text-red-600 focus:bg-transparent"
                              >
                                {subcategory.title}
                              </NavigationMenuLink>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<Link href="/about" />}
                  className="px-2.5 text-sm font-semibold text-white hover:bg-white/10 hover:text-red-400 focus:bg-white/10"
                >
                  About Us
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<Link href="/contact" />}
                  className="px-2.5 text-sm font-semibold text-white hover:bg-white/10 hover:text-red-400 focus:bg-white/10"
                >
                  Contact Us
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<Link href="/blog" />}
                  className="px-2.5 text-sm font-semibold text-white hover:bg-white/10 hover:text-red-400 focus:bg-white/10"
                >
                  Blog
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          <HeaderProductSearch />
          <ProfileMenuFeature />
          <CartHeaderFeature />
        </div>
        <details className="group/shop-mobile relative lg:hidden">
          <summary
            aria-label="Open shop menu"
            className="inline-flex size-10 cursor-pointer list-none items-center justify-center rounded-full hover:bg-white/10 [&::-webkit-details-marker]:hidden"
          >
            <Menu />
          </summary>
          <div className="absolute right-0 top-12 z-50 max-h-[75vh] w-[min(92vw,390px)] overflow-auto rounded-xl border border-white/10 bg-[#0c1b27] p-4 shadow-2xl">
            <div className="mb-3 grid grid-cols-3 gap-3 border-b border-white/10 pb-4 text-sm font-semibold">
              <Link href="/about">About Us</Link>
              <Link href="/contact">Contact Us</Link>
              <Link href="/blog">Blog</Link>
            </div>
            {mainMenu?.items?.map((category) => (
              <section className="border-b border-white/10 py-3 last:border-0" key={category.title}>
                <Link href={`/shop/${category.url}`} className="font-bold">
                  {category.title}
                </Link>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {category.items.map((subcategory) => (
                    <Link
                      key={subcategory.title}
                      href={`/shop/${category.url}?subcategory=${encodeURIComponent(subcategory.url)}`}
                      className="text-xs text-white/70"
                    >
                      {subcategory.title}
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </details>
      </div>
    </header>
  );
}
