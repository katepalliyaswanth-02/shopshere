import { CART_CONFIG } from "@/config/cart";

const currencyFormatter = new Intl.NumberFormat(
  CART_CONFIG.LOCALE,
  {
    style: "currency",
    currency: CART_CONFIG.CURRENCY,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }
);

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}
