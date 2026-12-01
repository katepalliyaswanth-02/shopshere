import { BadgePercent } from "lucide-react";

type ProductDiscountProps = {
  price: number;
  originalPrice: number;
  variant?: "badge" | "savings";
};

export default function ProductDiscount({
  price,
  originalPrice,
  variant = "badge",
}: ProductDiscountProps) {
  // Calculate how much money the customer saves.
  const savings = Math.max(0, originalPrice - price);

  // Calculate the discount percentage safely.
  const discountPercentage =
    originalPrice > 0 && savings > 0
      ? Math.round((savings / originalPrice) * 100)
      : 0;

  // Do not show a discount if there are no savings.
  if (savings <= 0) {
    return null;
  }

  // Format currency in Indian rupees.
  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Discount badge displayed over the product image.
  if (variant === "badge") {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold tracking-wide text-white shadow-sm">
        <BadgePercent size={14} aria-hidden="true" />
        {discountPercentage}% OFF
      </span>
    );
  }

  // Savings message displayed below the product price.
  return (
    <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
      <BadgePercent size={15} aria-hidden="true" />
      You save {formatPrice(savings)}
    </p>
  );
}