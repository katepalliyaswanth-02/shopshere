// ==========================================
// ShopSphere - Shopping Cart Utilities
// ==========================================

import { CART_CONFIG } from "@/config/cart";
import { products } from "@/data/products";

import type { Product } from "@/data/products";

import type {
  ProductId,
  CartItem,
  CartProduct,
  CartSummary,
} from "@/types/cart";

// ==========================================
// Product Lookup Table
// ==========================================

const productMap = new Map<ProductId, Product>(
  products.map((product) => [product.id, product])
);

// ==========================================
// 1. Validate Product ID
// ==========================================

export function isValidProductId(
  productId: unknown
): productId is ProductId {
  return (
    typeof productId === "number" &&
    Number.isSafeInteger(productId) &&
    productId > 0
  );
}

// ==========================================
// 2. Find Product by ID
// ==========================================

export function getProductById(
  productId: ProductId,
  catalog?: readonly Product[]
): Product | undefined {
  if (!isValidProductId(productId)) {
    return undefined;
  }

  return catalog ? catalog.find(p => p.id === productId) : productMap.get(productId);
}

// ==========================================
// 3. Check Product Availability
// ==========================================

export function isProductAvailable(
  productId: ProductId,
  catalog?: readonly Product[]
): boolean {
  const product = getProductById(productId, catalog);

  return product?.inStock === true;
}

// ==========================================
// 4. Validate Quantity
// ==========================================

export function isValidQuantity(
  quantity: unknown
): quantity is number {
  return (
    typeof quantity === "number" &&
    Number.isSafeInteger(quantity) &&
    quantity >= CART_CONFIG.MIN_QUANTITY &&
    quantity <= CART_CONFIG.MAX_QUANTITY
  );
}

// ==========================================
// 5. Clamp Quantity
// ==========================================

export function clampQuantity(
  quantity: number
): number {
  if (!Number.isSafeInteger(quantity)) {
    throw new RangeError(
      "Quantity must be a safe integer."
    );
  }

  return Math.min(
    CART_CONFIG.MAX_QUANTITY,
    Math.max(
      CART_CONFIG.MIN_QUANTITY,
      quantity
    )
  );
}

// ==========================================
// 6. Get Cart Item Quantity
// ==========================================

export function getCartItemQuantity(
  items: readonly CartItem[],
  productId: ProductId
): number {
  const item = items.find(
    (item) => item.productId === productId
  );

  return item?.quantity ?? 0;
}

// ==========================================
// 7. Check Product Membership
// ==========================================

export function isProductInCart(
  items: readonly CartItem[],
  productId: ProductId
): boolean {
  return getCartItemQuantity(items, productId) > 0;
}

// ==========================================
// 8. Normalize Cart Items
// ==========================================

export function normalizeCartItems(
  input: unknown,
  catalog?: readonly Product[]
): CartItem[] {
  // Reject non-array input.
  if (!Array.isArray(input)) {
    return [];
  }

  const quantities = new Map<ProductId, number>();

  for (const entry of input) {
    // Reject null and non-object entries.
    if (
      typeof entry !== "object" ||
      entry === null
    ) {
      continue;
    }

    const candidate = entry as Record<string, unknown>;

    const productId = candidate.productId;
    const quantity = candidate.quantity;

    // Reject invalid IDs, quantities and products.
    if (
      !isValidProductId(productId) ||
      !isValidQuantity(quantity) ||
      !isProductAvailable(productId, catalog)
    ) {
      continue;
    }

    const existingQuantity =
      quantities.get(productId) ?? 0;

    // Merge duplicates and enforce quantity limits.
    quantities.set(
      productId,
      clampQuantity(existingQuantity + quantity)
    );
  }

  return Array.from(
    quantities,
    ([productId, quantity]) => ({
      productId,
      quantity,
    })
  );
}

// ==========================================
// 9. Resolve Cart Products
// ==========================================

export function resolveCartProducts(
  items: readonly CartItem[],
  catalog?: readonly Product[]
): CartProduct[] {
  const normalizedItems = normalizeCartItems(items, catalog);

  const cartProducts: CartProduct[] = [];

  for (const item of normalizedItems) {
    const product = getProductById(item.productId, catalog);

    if (!product || !product.inStock) {
      continue;
    }

    const lineTotal =
      product.price * item.quantity;

    const lineOriginalTotal =
      product.originalPrice * item.quantity;

    const lineSavings =
      lineOriginalTotal - lineTotal;

    cartProducts.push({
      ...product,
      quantity: item.quantity,
      lineTotal,
      lineOriginalTotal,
      lineSavings,
    });
  }

  return cartProducts;
}

// ==========================================
// 10. Calculate Cart Summary
// ==========================================

export function calculateCartSummary(
  cartProducts: readonly CartProduct[]
): CartSummary {
  return cartProducts.reduce<CartSummary>(
    (summary, product) => ({
      uniqueItemCount:
        summary.uniqueItemCount + 1,

      totalItems:
        summary.totalItems + product.quantity,

      subtotal:
        summary.subtotal + product.lineTotal,

      originalTotal:
        summary.originalTotal +
        product.lineOriginalTotal,

      totalSavings:
        summary.totalSavings + product.lineSavings,
    }),
    {
      uniqueItemCount: 0,
      totalItems: 0,
      subtotal: 0,
      originalTotal: 0,
      totalSavings: 0,
    }
  );
}
