import type { Metadata } from "next";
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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [mainMenu, brandDetails] = await Promise.all([getMainMenu(), getBrandDetails()]);
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <TanstackProvider>
          <CartProvider>
            <RouteWrapper
          header={<StoreHeader mainMenu={mainMenu} brandDetails={brandDetails}/>}
          footer={<StoreFooter mainMenu={mainMenu} brandDetails={brandDetails} />}
        >
          {children}
        </RouteWrapper>
            {children}
            <BottomNavigation />
          </CartProvider>
        </TanstackProvider>
      </body>
    </html>
  );
}
