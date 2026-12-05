export type CartMoneyViewModel = {
  amount: string;
  currencyCode: string;
};

export type CartLineViewModel = {
  id: string;
  quantity: number;
  title: string;
  href: string | null;
  variantTitle: string;
  imageUrl: string | null;
  imageAlt: string;
  unitPrice: CartMoneyViewModel;
  lineTotal: CartMoneyViewModel;
};

export type CartViewModel = {
  checkoutUrl: string;
  totalCount: number;
  subtotal: CartMoneyViewModel;
  total: CartMoneyViewModel;
  lines: CartLineViewModel[];
};
