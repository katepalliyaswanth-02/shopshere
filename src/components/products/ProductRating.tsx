import { Star } from "lucide-react";

type ProductRatingProps = {
  rating: number;
  reviewCount: number;
};

export default function ProductRating({
  rating,
  reviewCount,
}: ProductRatingProps) {
  // Keep the rating between 0 and 5
  const safeRating = Math.max(0, Math.min(5, rating));

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      aria-label={`Rated ${safeRating.toFixed(1)} out of 5 based on ${reviewCount} reviews`}
    >
      {/* Five visual stars */}
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => {
          // Fraction of this star that should be filled
          const fillPercentage =
            Math.max(0, Math.min(1, safeRating - index)) * 100;

          return (
            <span
              key={index}
              className="relative inline-flex h-4 w-4"
            >
              {/* Empty star */}
              <Star
                size={16}
                className="absolute inset-0 text-slate-300"
              />

              {/* Filled portion of the star */}
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fillPercentage}%` }}
              >
                <Star
                  size={16}
                  className="fill-amber-400 text-amber-400"
                />
              </span>
            </span>
          );
        })}
      </div>

      {/* Numerical rating */}
      <span className="text-sm font-bold text-slate-800">
        {safeRating.toFixed(1)}
      </span>

      {/* Number of reviews */}
      <span className="text-xs text-slate-500">
        ({reviewCount.toLocaleString("en-IN")} reviews)
      </span>
    </div>
  );
}