// #region Imports
import type { Address } from "~/features/account/account.types";
import type { OrderStatusEnum, PaymentMethodEnum } from "~/shared/enums";
import type { Totals } from "~/shared/types/api";
// #endregion

// #region Order Entity Types
export type OrderStatus = OrderStatusEnum;
export type PaymentMethod = PaymentMethodEnum;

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
// #endregion

// #region Order DTO Types
export interface PlaceOrderInput {
  addressId: number;
  quoteToken: string;
  paymentMethod: PaymentMethod;
  idempotencyKey: string;
}
// #endregion
