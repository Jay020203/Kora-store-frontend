export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiPaginatedSuccess<T> {
  success: true;
  data: T[];
  pagination: Pagination;
}

export interface ApiErrorPayload {
  success?: false;
  code?: string;
  message?: string;
  details?: unknown;
}

export interface Totals {
  currency: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  subtotalMinor: number;
  discountMinor: number;
  shippingMinor: number;
  totalMinor: number;
}
