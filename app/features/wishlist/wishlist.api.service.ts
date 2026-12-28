// #region Imports
import { apiClient } from "~/shared/api";

import type { ApiSuccess } from "~/shared/types/api";

import type { WishlistItem } from "./wishlist.types";
// #endregion

// #region Constants
const WISHLIST_BASE_URL = "/wishlist";
// #endregion

// #region Wishlist API Service
export const wishlistApiService = {
  async getWishlist(): Promise<WishlistItem[]> {
    const { data } = await apiClient.get<ApiSuccess<WishlistItem[]>>(
      WISHLIST_BASE_URL,
    );
    return data.data;
  },

  async add(productId: number): Promise<WishlistItem[]> {
    const { data } = await apiClient.put<ApiSuccess<WishlistItem[]>>(
      `${WISHLIST_BASE_URL}/${productId}`,
    );
    return data.data;
  },

  async remove(productId: number): Promise<WishlistItem[]> {
    const { data } = await apiClient.delete<ApiSuccess<WishlistItem[]>>(
      `${WISHLIST_BASE_URL}/${productId}`,
    );
    return data.data;
  },
};
// #endregion
