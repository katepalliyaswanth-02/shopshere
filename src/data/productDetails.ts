import type { Product } from "@/data/products";

import type {
  ProductDetails,
} from "@/types/productDetails";

type ProductDetailsContent = Pick<
  ProductDetails,
  "description" | "highlights" | "specifications"
>;

export const productDetails: Readonly<
  Partial<Record<Product["id"], ProductDetailsContent>>
> = {
  1: {
    description:
      "Explore everyday audio with the SoundWave Wireless Bluetooth Headphones. A convenient choice for enjoying music, entertainment and everyday listening.",

    highlights: [
      "Wireless Bluetooth headphones",
      "Designed for everyday listening",
      "SoundWave product collection",
    ],

    specifications: [
      { label: "Product type", value: "Headphones" },
      { label: "Connectivity", value: "Bluetooth" },
      { label: "Usage", value: "Everyday audio" },
    ],
  },

  2: {
    description:
      "Discover the FitPulse Smart Fitness Watch, a wearable accessory for customers interested in fitness and everyday technology.",

    highlights: [
      "Smart fitness watch",
      "Wearable technology",
      "Everyday fitness accessory",
    ],

    specifications: [
      { label: "Product type", value: "Smartwatch" },
      { label: "Collection", value: "Fitness" },
      { label: "Usage", value: "Everyday wear" },
    ],
  },

  3: {
    description:
      "Explore the StrideX Men's Running Shoes, a footwear option designed for customers looking for running and casual athletic styles.",

    highlights: [
      "Men's running shoes",
      "Athletic footwear style",
      "StrideX footwear collection",
    ],

    specifications: [
      { label: "Product type", value: "Running shoes" },
      { label: "Department", value: "Men" },
      { label: "Style", value: "Athletic" },
    ],
  },

  4: {
    description:
      "The UrbanTrail Everyday Travel Backpack is an accessory for carrying everyday belongings while travelling, commuting or studying.",

    highlights: [
      "Everyday travel backpack",
      "Suitable for daily carrying needs",
      "UrbanTrail accessories collection",
    ],

    specifications: [
      { label: "Product type", value: "Backpack" },
      { label: "Style", value: "Everyday travel" },
      { label: "Usage", value: "Daily carrying" },
    ],
  },

  5: {
    description:
      "Explore portable audio with the SoundWave Portable Bluetooth Speaker, designed for customers who enjoy convenient wireless listening.",

    highlights: [
      "Portable Bluetooth speaker",
      "Wireless audio product",
      "SoundWave electronics collection",
    ],

    specifications: [
      { label: "Product type", value: "Speaker" },
      { label: "Connectivity", value: "Bluetooth" },
      { label: "Style", value: "Portable" },
    ],
  },

  6: {
    description:
      "The UrbanWear Classic Cotton T-Shirt offers a classic clothing style for everyday casual outfits.",

    highlights: [
      "Classic cotton T-shirt",
      "Everyday casual clothing",
      "UrbanWear fashion collection",
    ],

    specifications: [
      { label: "Product type", value: "T-shirt" },
      { label: "Material", value: "Cotton" },
      { label: "Style", value: "Casual" },
    ],
  },
};