// #region Shared Enums
export enum OrderStatusEnum {
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled",
}

export enum PaymentMethodEnum {
  CASH_ON_DELIVERY = "cash_on_delivery",
  MOCK_CARD = "mock_card",
}

export enum ProductSortEnum {
  NEWEST = "newest",
  PRICE_ASC = "price_asc",
  PRICE_DESC = "price_desc",
  NAME_ASC = "name_asc",
  NAME_DESC = "name_desc",
  RATING_DESC = "rating_desc",
}

export enum AccountTabEnum {
  PROFILE = "profile",
  ADDRESSES = "addresses",
}

export enum ToastVariantEnum {
  SUCCESS = "success",
  ERROR = "error",
  INFO = "info",
}

export enum BooleanFilterEnum {
  TRUE = "true",
  FALSE = "false",
}
// #endregion
