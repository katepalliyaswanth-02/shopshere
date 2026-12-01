type ProductPriceProps = {
  price: number;
  originalPrice: number;
  size?: "sm" | "md" | "lg";
};

// Reusable Indian currency formatter
const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function ProductPrice({
  price,
  originalPrice,
  size = "md",
}: ProductPriceProps) {
  // Check whether the product has a real discount
  const hasDiscount = originalPrice > price;

  // Format prices in Indian rupees
  const formattedPrice = currencyFormatter.format(price);

  const formattedOriginalPrice =
    currencyFormatter.format(originalPrice);

  // Responsive text sizes
  const priceSizes = {
    sm: "text-lg sm:text-xl",
    md: "text-xl sm:text-2xl",
    lg: "text-2xl sm:text-3xl",
  };

  return (
    <div
      className="flex flex-wrap items-baseline gap-x-2 gap-y-1"
      aria-label={
        hasDiscount
          ? `Price ${formattedPrice}, originally ${formattedOriginalPrice}`
          : `Price ${formattedPrice}`
      }
    >
      {/* CURRENT SELLING PRICE */}
      <span
        className={`font-extrabold tracking-tight text-slate-900 ${priceSizes[size]}`}
      >
        {formattedPrice}
      </span>

      {/* ORIGINAL PRICE */}
      {hasDiscount && (
        <span className="text-sm font-medium text-slate-400 line-through sm:text-base">
          {formattedOriginalPrice}
        </span>
      )}
    </div>
  );
}