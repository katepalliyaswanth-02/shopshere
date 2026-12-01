// ==========================================
// ShopSphere - Shopping Cart Configuration
// ==========================================

export const CART_CONFIG = {
  STORAGE_KEY: "shopsphere-cart",

  STORAGE_VERSION: 1,

  MIN_QUANTITY: 1,

  MAX_QUANTITY: 10,

  DEFAULT_QUANTITY: 1,

  CURRENCY: "INR",

  LOCALE: "en-IN",
} as const;
