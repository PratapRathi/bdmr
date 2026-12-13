import type { Metadata } from "next";
import { Suspense } from "react";
import { CartProvider } from "@/modules/cart/context/CartProvider";
import { BottomNavigation } from "@/modules/dashboard/ui/BottomNavigation";
import "./globals.css";
import TanstackProvider from "@/lib/tanstack/tanstack-provider";
import { getBrandDetails, getMainMenu } from "@/modules/commerce/shopify/server/client";
import RouteWrapper from "@/components/RootLayoutWrapper";
import { StoreHeader } from "@/components/StoreHeader";
import { StoreFooter } from "@/components/StoreFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.bdmrcricket.com"),
  title: "BDMR — Made for the long game",
  description: "Premium cricket equipment, crafted in Meerut.",
};

async function StoreHeaderWithData() {
  const [mainMenu, brandDetails] = await Promise.all([getMainMenu(), getBrandDetails()]);
  return <StoreHeader mainMenu={mainMenu} brandDetails={brandDetails} />;
}

async function StoreFooterWithData() {
  const [mainMenu, brandDetails] = await Promise.all([getMainMenu(), getBrandDetails()]);
  return <StoreFooter mainMenu={mainMenu} brandDetails={brandDetails} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  const header = <Suspense fallback={<div aria-hidden className="h-19 animate-pulse border-b border-white/10 bg-[#07121d]" />}><StoreHeaderWithData /></Suspense>;
  const footer = <Suspense fallback={<div aria-hidden className="h-64 animate-pulse bg-[#07121d]" />}><StoreFooterWithData /></Suspense>;

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <TanstackProvider>
          <CartProvider>
            <Suspense fallback={<div className="min-h-screen bg-white text-slate-950">{header}{children}{footer}</div>}>
              <RouteWrapper header={header} footer={footer}>{children}</RouteWrapper>
            </Suspense>
            <BottomNavigation />
          </CartProvider>
        </TanstackProvider>
      </body>
    </html>
  );
}
