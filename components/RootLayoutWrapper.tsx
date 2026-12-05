"use client";

import { usePathname } from "next/navigation";

export default function RouteWrapper({
  children,
  header,
  footer,
}: {
  children: React.ReactNode;
  header: React.ReactNode;
  footer: React.ReactNode;
}) {
  const pathname = usePathname();

  const classes =
    pathname === "/"
      ? "min-h-screen bg-[#0b1721] text-slate-950"
        : pathname === "/shop" || pathname.startsWith("/blog/")
        ? "min-h-screen bg-slate-50 text-slate-950"
        : pathname === "/shop" || pathname.startsWith("/contact/")
        ? "min-h-screen bg-slate-50 text-slate-950"
        : "min-h-screen bg-white text-slate-950";

  return (
    <div className={classes}>
      {header}
      {children}
      {footer}
    </div>
  );
}
