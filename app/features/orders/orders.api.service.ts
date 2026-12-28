// #region Imports
import { apiClient, type OrderQueryParams } from "~/shared/api";

import type { ApiPaginatedSuccess, ApiSuccess } from "~/shared/types/api";

import type { Order, PlaceOrderInput, Quote } from "./orders.types";
// #endregion

// #region Constants
const ORDER_ENDPOINTS = {
  Quote: "/checkout/quote",
  Orders: "/orders",
} as const;
// #endregion

// #region Orders API Service
export const ordersApiService = {
  async createQuote(addressId: number): Promise<Quote> {
    const { data } = await apiClient.post<ApiSuccess<Quote>>(
      ORDER_ENDPOINTS.Quote,
      { addressId },
    );
    return data.data;
  },

  async placeOrder(input: PlaceOrderInput): Promise<Order> {
    const { idempotencyKey, ...body } = input;
    const { data } = await apiClient.post<ApiSuccess<Order>>(
      ORDER_ENDPOINTS.Orders,
      body,
      {
        headers: {
          "Idempotency-Key": idempotencyKey,
        },
      },
    );
    return data.data;
  },

  async getOrders(
    params: OrderQueryParams,
  ): Promise<ApiPaginatedSuccess<Order>> {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== undefined),
    );
    const { data } = await apiClient.get<ApiPaginatedSuccess<Order>>(
      ORDER_ENDPOINTS.Orders,
      { params: cleaned },
    );
    return data;
  },

  async getOrderById(id: number): Promise<Order> {
    const { data } = await apiClient.get<ApiSuccess<Order>>(
      `${ORDER_ENDPOINTS.Orders}/${id}`,
    );
    return data.data;
  },

  async cancelOrder(id: number): Promise<Order> {
    const { data } = await apiClient.post<ApiSuccess<Order>>(
      `${ORDER_ENDPOINTS.Orders}/${id}/cancel`,
    );
    return data.data;
  },
};
// #endregion
