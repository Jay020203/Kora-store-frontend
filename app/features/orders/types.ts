import type { Address } from "~/features/account/types";
import type { Totals } from "~/shared/types/api";

export type OrderStatus = "confirmed" | "cancelled";
export type PaymentMethod = "cash_on_delivery" | "mock_card";

export interface OrderItem {
  productId: number;
  title: string;
  imageUrl: string;
  quantity: number;
  unitPrice: number;
  unitPriceMinor: number;
  lineTotal: number;
  lineTotalMinor: number;
}

export interface Quote {
  address: Address;
  items: OrderItem[];
  totals: Totals;
  coupon: Record<string, unknown> | null;
  quoteToken: string;
  expiresIn: number;
}

export interface Order {
  id: number;
  status: OrderStatus;
  address: Address;
  items: OrderItem[];
  totals: Totals;
  paymentMethod: PaymentMethod;
  createdAt: string;
  cancelledAt: string | null;
}

export interface PlaceOrderInput {
  addressId: number;
  quoteToken: string;
  paymentMethod: PaymentMethod;
  idempotencyKey: string;
}
