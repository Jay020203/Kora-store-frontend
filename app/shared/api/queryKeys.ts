// #region Imports
import type {
  BooleanFilterEnum,
  OrderStatusEnum,
  ProductSortEnum,
} from "~/shared/enums";
// #endregion

// #region Types
export interface ProductQueryParams {
  page?: number;
  limit?: number;
  q?: string;
  category?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  inStock?: BooleanFilterEnum;
  sort?: ProductSortEnum;
}

export interface OrderQueryParams {
  page?: number;
  limit?: number;
  status?: OrderStatusEnum;
}
// #endregion

// #region Query Key Factory
/**
 * Centralized TanStack Query key factory.
 * Guarantees consistent invalidation and avoids typo-based stale cache bugs.
 */
export const queryKeys = {
  categories: {
    all: ["categories"] as const,
  },
  products: {
    all: ["products"] as const,
    list: (params: ProductQueryParams) =>
      [...queryKeys.products.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.products.all, "detail", id] as const,
  },
  cart: {
    all: ["cart"] as const,
    current: () => [...queryKeys.cart.all, "current"] as const,
  },
  wishlist: {
    all: ["wishlist"] as const,
    list: () => [...queryKeys.wishlist.all, "list"] as const,
  },
  addresses: {
    all: ["addresses"] as const,
    list: () => [...queryKeys.addresses.all, "list"] as const,
  },
  orders: {
    all: ["orders"] as const,
    list: (params: OrderQueryParams) =>
      [...queryKeys.orders.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.orders.all, "detail", id] as const,
  },
} as const;
// #endregion
