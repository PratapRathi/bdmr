import type { Metadata } from "next";
import { CartProvider } from "@/modules/cart/context/CartProvider";
import { BottomNavigation } from "@/modules/dashboard/ui/BottomNavigation";
import "./globals.css";
import TanstackProvider from "@/lib/tanstack/tanstack-provider";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.bdmrcricket.com"),
  title: "BDMR — Made for the long game",
  description: "Premium cricket equipment, crafted in Meerut.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <TanstackProvider>
          <CartProvider>
            {children}
            <BottomNavigation />
          </CartProvider>
        </TanstackProvider>
      </body>
    </html>
  );
}
