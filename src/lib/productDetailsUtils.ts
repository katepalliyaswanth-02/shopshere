import { products } from "@/data/products";
import { productDetails } from "@/data/productDetails";

import type {
  DetailedProduct,
} from "@/types/productDetails";

export function parseProductId(
  value: string
): number | undefined {
  if (!/^[1-9]\d*$/.test(value)) {
    return undefined;
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id)) {
    return undefined;
  }

  return id;
}

export function getDetailedProduct(
  productId: number
): DetailedProduct | undefined {
  const product = products.find(
    (item) => item.id === productId
  );

  if (!product) {
    return undefined;
  }

  const details = productDetails[product.id];

  return {
    ...product,

    description:
      details?.description ??
      `Explore ${product.name} from ${product.brand}.`,

    highlights:
      details?.highlights ?? [],

    specifications: [
      {
        label: "Brand",
        value: product.brand,
      },
      {
        label: "Category",
        value: product.category,
      },
      {
        label: "Product ID",
        value: String(product.id),
      },
      ...(details?.specifications ?? []),
    ],

    images: [
      {
        src: product.image,
        alt: product.name,
      },
    ],
  };
}

export function getDetailedProductByParam(
  value: string
): DetailedProduct | undefined {
  const productId = parseProductId(value);

  if (productId === undefined) {
    return undefined;
  }

  return getDetailedProduct(productId);
}

export function getProductStaticParams(): {
  id: string;
}[] {
  return products.map((product) => ({
    id: String(product.id),
  }));
}