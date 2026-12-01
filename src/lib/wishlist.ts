const WISHLIST_KEY = "shopsphere-wishlist";
const WISHLIST_EVENT = "shopsphere-wishlist-change";

// 1. Read saved wishlist
export function getSavedWishlist(): number[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const savedWishlist =
      window.localStorage.getItem(WISHLIST_KEY);

    if (!savedWishlist) {
      return [];
    }

    const parsed: unknown = JSON.parse(savedWishlist);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return [
      ...new Set(
        parsed.filter(
          (id): id is number =>
            typeof id === "number" &&
            Number.isSafeInteger(id) &&
            id > 0
        )
      ),
    ];
  } catch (error) {
    console.error("Could not read wishlist:", error);
    return [];
  }
}

// 2. Check whether a product is wishlisted
export function isProductWishlisted(
  productId: number
): boolean {
  return getSavedWishlist().includes(productId);
}

// 3. Toggle wishlist membership
export function toggleWishlist(
  productId: number
): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const wishlist = getSavedWishlist();

    const updatedWishlist = wishlist.includes(productId)
      ? wishlist.filter((id) => id !== productId)
      : [...wishlist, productId];

    window.localStorage.setItem(
      WISHLIST_KEY,
      JSON.stringify(updatedWishlist)
    );

    window.dispatchEvent(
      new Event(WISHLIST_EVENT)
    );
  } catch (error) {
    console.error("Could not update wishlist:", error);
  }
}

// 4. Subscribe to wishlist changes
export function subscribeToWishlist(
  callback: () => void
): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === WISHLIST_KEY ||
      event.key === null
    ) {
      callback();
    }
  };

  window.addEventListener(
    WISHLIST_EVENT,
    callback
  );

  window.addEventListener(
    "storage",
    handleStorage
  );

  // Remove listeners when no longer needed
  return () => {
    window.removeEventListener(
      WISHLIST_EVENT,
      callback
    );

    window.removeEventListener(
      "storage",
      handleStorage
    );
  };
}
