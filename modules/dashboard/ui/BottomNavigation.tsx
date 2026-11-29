import Link from "next/link";
import { BookOpen, CircleUserRound, Grid2X2, House, Tag } from "lucide-react";

const items = [
  { label: "Home", href: "/#home", icon: House },
  { label: "Categories", href: "/#categories", icon: Grid2X2 },
  { label: "Offers", href: "/#featured", icon: Tag },
  { label: "Blog", href: "/blog", icon: BookOpen },
  { label: "Account", href: "/account", icon: CircleUserRound },
];

export function BottomNavigation() {
  return (
    <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),0.4rem)] pt-2 shadow-[0_-5px_20px_#00000012] backdrop-blur md:hidden">
      {items.map(({ label, href, icon: Icon }) => (
        <Link key={label} href={href} className="flex flex-col items-center gap-1 text-[10px] text-slate-800 hover:text-red-600">
          <Icon size={22} strokeWidth={1.8} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
