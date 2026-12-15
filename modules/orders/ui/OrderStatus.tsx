export function orderStatusLabel(status: string | null | undefined) {
  if (!status) return "Unavailable";
  return status.toLowerCase().split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

export function OrderStatus({ status, kind }: { status: string | null; kind: "payment" | "fulfillment" }) {
  const normalized = status?.toUpperCase() ?? "";
  const positive = kind === "payment"
    ? ["PAID", "PARTIALLY_REFUNDED"].includes(normalized)
    : ["FULFILLED"].includes(normalized);
  const negative = ["REFUNDED", "VOIDED", "RESTOCKED"].includes(normalized) || (kind === "fulfillment" && normalized === "UNFULFILLED");
  const color = positive ? "bg-emerald-50 text-emerald-800" : negative ? "bg-slate-100 text-slate-700" : "bg-amber-50 text-amber-800";

  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>{orderStatusLabel(status)}</span>;
}
