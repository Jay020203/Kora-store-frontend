import type { Product } from "~/features/catalog/types";
import type { Totals } from "~/shared/types/api";

export interface StockIssue {
  productId: number;
  requested: number;
  available: number;
}

export interface AppliedCoupon {
  code: string;
  valid: boolean;
  reason: string | null;
  discountMinor: number;
  percent?: number;
  minimumSubtotal?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  lineTotal: number;
  lineTotalMinor: number;
  available: boolean;
  availableStock: number;
}

export interface Cart {
  version: number;
  items: CartItem[];
  itemCount: number;
  issues: StockIssue[];
  coupon: AppliedCoupon | null;
  totals: Totals;
}

export interface CouponFormValues {
  code: string;
}

export interface DemoCouponOption {
  code: string;
  note: string;
}
