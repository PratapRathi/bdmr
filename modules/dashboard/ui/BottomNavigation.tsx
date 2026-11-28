import { CircleUserRound, Grid2X2, House, PlayCircle, Tag } from "lucide-react";

const items = [
  { label: "Home", icon: House, active: true },
  { label: "Categories", icon: Grid2X2 },
  { label: "Offers", icon: Tag },
  { label: "Videos", icon: PlayCircle },
  { label: "Account", icon: CircleUserRound },
];

export function BottomNavigation() {
  return <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),0.4rem)] pt-2 shadow-[0_-5px_20px_#00000012] backdrop-blur md:hidden">{items.map(({ label, icon: Icon, active }) => <a key={label} href={label === "Home" ? "#home" : label === "Categories" ? "#categories" : "#footer"} className={`flex flex-col items-center gap-1 text-[10px] ${active ? "text-red-600" : "text-slate-800"}`}><Icon size={22} strokeWidth={active ? 2.4 : 1.8} /><span>{label}</span></a>)}</nav>;
}
