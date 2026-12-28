// #region Imports
import { apiClient } from "~/shared/api";

import type { ApiSuccess } from "~/shared/types/api";

import type { Cart } from "./cart.types";
// #endregion

// #region Constants
const CART_ENDPOINTS = {
  Base: "/cart",
  Items: "/cart/items",
  Coupon: "/cart/coupon",
} as const;
// #endregion

// #region Cart API Service
export const cartApiService = {
  async getCart(): Promise<Cart> {
    const { data } = await apiClient.get<ApiSuccess<Cart>>(CART_ENDPOINTS.Base);
    return data.data;
  },

  async clearCart(): Promise<Cart> {
    const { data } = await apiClient.delete<ApiSuccess<Cart>>(CART_ENDPOINTS.Base);
    return data.data;
  },

  async addItem(productId: number, quantity = 1): Promise<Cart> {
    const { data } = await apiClient.post<ApiSuccess<Cart>>(CART_ENDPOINTS.Items, {
      productId,
      quantity,
    });
    return data.data;
  },

  async updateItemQuantity(productId: number, quantity: number): Promise<Cart> {
    const { data } = await apiClient.patch<ApiSuccess<Cart>>(
      `${CART_ENDPOINTS.Items}/${productId}`,
      { quantity },
    );
    return data.data;
  },

  async removeItem(productId: number): Promise<Cart> {
    const { data } = await apiClient.delete<ApiSuccess<Cart>>(
      `${CART_ENDPOINTS.Items}/${productId}`,
    );
    return data.data;
  },

  async applyCoupon(code: string): Promise<Cart> {
    const { data } = await apiClient.post<ApiSuccess<Cart>>(CART_ENDPOINTS.Coupon, {
      code: code.trim().toUpperCase(),
    });
    return data.data;
  },

  async removeCoupon(): Promise<Cart> {
    const { data } = await apiClient.delete<ApiSuccess<Cart>>(CART_ENDPOINTS.Coupon);
    return data.data;
  },
};
// #endregion
