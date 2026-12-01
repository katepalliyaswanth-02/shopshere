import type { Product } from "@/data/products";

// 1. Allowed sorting options
export type SortOption =
  | "default"
  | "price-low"
  | "price-high"
  | "rating-high"
  | "rating-low";

// 2. Sorting option structure
type SortOptionItem = {
  value: SortOption;
  label: string;
};

// 3. Sorting configuration
export const SORT_OPTIONS: SortOptionItem[] = [
  {
    value: "default",
    label: "Default",
  },
  {
    value: "price-low",
    label: "Price: Low to High",
  },
  {
    value: "price-high",
    label: "Price: High to Low",
  },
  {
    value: "rating-high",
    label: "Rating: High to Low",
  },
  {
    value: "rating-low",
    label: "Rating: Low to High",
  },
];

// 4. Generate unique categories
export function getCategories(
  products: readonly Product[]
): string[] {
  return [
    "All",
    ...new Set(
      products.map((product) => product.category)
    ),
  ];
}

// 5. Count products by category
export function getCategoryCount(
  products: readonly Product[],
  category: string
): number {
  if (category === "All") {
    return products.length;
  }

  return products.filter(
    (product) => product.category === category
  ).length;
}

// 6. Filter products
export function filterProducts(
  products: readonly Product[],
  category: string
): Product[] {
  if (category === "All") {
    return [...products];
  }

  return products.filter(
    (product) => product.category === category
  );
}

// 7. Sort products safely
export function sortProducts(
  products: readonly Product[],
  sortOption: SortOption
): Product[] {
  const sortedProducts = [...products];

  switch (sortOption) {
    case "price-low":
      return sortedProducts.sort(
        (a, b) => a.price - b.price || a.id - b.id
      );

    case "price-high":
      return sortedProducts.sort(
        (a, b) => b.price - a.price || a.id - b.id
      );

    case "rating-high":
      return sortedProducts.sort(
        (a, b) => b.rating - a.rating || a.id - b.id
      );

    case "rating-low":
      return sortedProducts.sort(
        (a, b) => a.rating - b.rating || a.id - b.id
      );

    case "default":
    default:
      return sortedProducts;
  }
}

// 8. Find the sorting label
export function getSortLabel(
  sortOption: SortOption
): string {
  return (
    SORT_OPTIONS.find(
      (option) => option.value === sortOption
    )?.label ?? "Default"
  );
}
