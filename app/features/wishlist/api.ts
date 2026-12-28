import type { Product } from "~/features/catalog/types";
import { apiClient } from "~/shared/api";
import type { ApiSuccess } from "~/shared/types/api";

export const wishlistApi = {
  async getWishlist(): Promise<Product[]> {
    const { data } = await apiClient.get<ApiSuccess<Product[]>>("/wishlist");
    return data.data;
  },

  async add(productId: number): Promise<Product[]> {
    const { data } = await apiClient.put<ApiSuccess<Product[]>>(`/wishlist/${productId}`);
    return data.data;
  },

  async remove(productId: number): Promise<Product[]> {
    const { data } = await apiClient.delete<ApiSuccess<Product[]>>(
      `/wishlist/${productId}`,
    );
    return data.data;
  },
};
