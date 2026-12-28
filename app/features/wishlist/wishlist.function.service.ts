// #region Imports
import type { WishlistItem } from "./wishlist.types";
// #endregion

// #region Wishlist Function Service
export const wishlistFunctionService = {
  isSaved(wishlistIds: Set<number>, productId: number): boolean {
    return wishlistIds.has(productId);
  },

  canMoveToCart(item: WishlistItem): boolean {
    return item.available && item.stock > 0;
  },
};
// #endregion
