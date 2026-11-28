import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BDMR — Made for the long game",
  description: "Premium cricket equipment, crafted in Meerut.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
