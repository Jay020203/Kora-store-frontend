import { apiClient } from "~/shared/api";
import type { ApiSuccess } from "~/shared/types/api";
import type { Cart } from "./types";

export const cartApi = {
  async getCart(): Promise<Cart> {
    const { data } = await apiClient.get<ApiSuccess<Cart>>("/cart");
    return data.data;
  },

  async clearCart(): Promise<Cart> {
    const { data } = await apiClient.delete<ApiSuccess<Cart>>("/cart");
    return data.data;
  },

  async addItem(productId: number, quantity = 1): Promise<Cart> {
    const { data } = await apiClient.post<ApiSuccess<Cart>>("/cart/items", {
      productId,
      quantity,
    });
    return data.data;
  },

  async updateItemQuantity(productId: number, quantity: number): Promise<Cart> {
    const { data } = await apiClient.patch<ApiSuccess<Cart>>(
      `/cart/items/${productId}`,
      { quantity },
    );
    return data.data;
  },

  async removeItem(productId: number): Promise<Cart> {
    const { data } = await apiClient.delete<ApiSuccess<Cart>>(
      `/cart/items/${productId}`,
    );
    return data.data;
  },

  async applyCoupon(code: string): Promise<Cart> {
    const { data } = await apiClient.post<ApiSuccess<Cart>>("/cart/coupon", {
      code: code.trim().toUpperCase(),
    });
    return data.data;
  },

  async removeCoupon(): Promise<Cart> {
    const { data } = await apiClient.delete<ApiSuccess<Cart>>("/cart/coupon");
    return data.data;
  },
};
