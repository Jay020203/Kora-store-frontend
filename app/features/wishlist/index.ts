// #region Selective Public Exports
export { wishlistApiService } from "./wishlist.api.service";
export { wishlistFunctionService } from "./wishlist.function.service";
export { wishlistProductIdSchema } from "./wishlist.schema";
export {
  useToggleWishlist,
  useWishlist,
  useWishlistIds,
} from "./wishlist.tanstack.query.hook";

export type { WishlistItem } from "./wishlist.types";
// #endregion
