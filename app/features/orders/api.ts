import { apiClient, type OrderQueryParams } from "~/shared/api";
import type { ApiPaginatedSuccess, ApiSuccess } from "~/shared/types/api";
import type { Order, PlaceOrderInput, Quote } from "./types";

export const ordersApi = {
  async createQuote(addressId: number): Promise<Quote> {
    const { data } = await apiClient.post<ApiSuccess<Quote>>("/checkout/quote", {
      addressId,
    });
    return data.data;
  },

  async placeOrder(input: PlaceOrderInput): Promise<Order> {
    const { idempotencyKey, ...body } = input;
    const { data } = await apiClient.post<ApiSuccess<Order>>("/orders", body, {
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
    });
    return data.data;
  },

  async getOrders(params: OrderQueryParams): Promise<ApiPaginatedSuccess<Order>> {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== ""),
    );
    const { data } = await apiClient.get<ApiPaginatedSuccess<Order>>("/orders", {
      params: cleaned,
    });
    return data;
  },

  async getOrderById(id: number): Promise<Order> {
    const { data } = await apiClient.get<ApiSuccess<Order>>(`/orders/${id}`);
    return data.data;
  },

  async cancelOrder(id: number): Promise<Order> {
    const { data } = await apiClient.post<ApiSuccess<Order>>(`/orders/${id}/cancel`);
    return data.data;
  },
};
