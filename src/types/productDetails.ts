import type { Product } from "@/data/products";

export type ProductSpecification = {
  readonly label: string;
  readonly value: string;
};

export type ProductImage = {
  readonly src: string;
  readonly alt: string;
};

export type ProductDetails = {
  readonly description: string;
  readonly highlights: readonly string[];
  readonly images: readonly ProductImage[];
  readonly specifications: readonly ProductSpecification[];
};

export type DetailedProduct = Readonly<Product> &
  ProductDetails;

  