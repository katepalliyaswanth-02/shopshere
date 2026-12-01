// A TypeScript type describes the structure of a product.
export type Product = {
  id: number;
  name: string;
  brand: string;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  image: string;
  inStock: boolean;
};

// Free sample product data for ShopSphere.
// Prices, ratings, and products are illustrative.

export const products: Product[] = [
  {
    id: 1,
    name: "Wireless Bluetooth Headphones",
    brand: "SoundWave",
    category: "Electronics",
    price: 2499,
    originalPrice: 3999,
    rating: 4.5,
    reviewCount: 1248,
    image: "/products/headphones.jpg",
    inStock: true,
  },
  {
    id: 2,
    name: "Smart Fitness Watch",
    brand: "FitPulse",
    category: "Electronics",
    price: 3499,
    originalPrice: 5999,
    rating: 4.3,
    reviewCount: 856,
    image: "/products/smartwatch.jpg",
    inStock: true,
  },
  {
    id: 3,
    name: "Men's Running Shoes",
    brand: "StrideX",
    category: "Fashion",
    price: 1999,
    originalPrice: 3499,
    rating: 4.6,
    reviewCount: 2104,
    image: "/products/shoes.jpg",
    inStock: true,
  },
  {
    id: 4,
    name: "Everyday Travel Backpack",
    brand: "UrbanTrail",
    category: "Accessories",
    price: 1299,
    originalPrice: 2499,
    rating: 4.4,
    reviewCount: 672,
    image: "/products/backpack.jpg",
    inStock: true,
  },
  {
    id: 5,
    name: "Portable Bluetooth Speaker",
    brand: "SoundWave",
    category: "Electronics",
    price: 1799,
    originalPrice: 2999,
    rating: 4.2,
    reviewCount: 943,
    image: "/products/speaker.jpg",
    inStock: true,
  },
  {
    id: 6,
    name: "Classic Cotton T-Shirt",
    brand: "UrbanWear",
    category: "Fashion",
    price: 699,
    originalPrice: 1299,
    rating: 4.1,
    reviewCount: 432,
    image: "/products/tshirt.jpg",
    inStock: true,
  },
];