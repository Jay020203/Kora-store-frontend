// #region Selective Public Exports
export { cartApiService } from "./cart.api.service";
export { cartFunctionService, DEMO_COUPONS } from "./cart.function.service";
export { couponSchema } from "./cart.schema";
export {
  useAddToCart,
  useApplyCoupon,
  useCart,
  useClearCart,
  useRemoveCartItem,
  useRemoveCoupon,
  useUpdateCartQuantity,
} from "./cart.tanstack.query.hook";
export { useAddToCartAction } from "./useAddToCartAction";

export type {
  AppliedCoupon,
  Cart,
  CartItem,
  CouponFormValues,
  DemoCouponOption,
  StockIssue,
} from "./cart.types";
// #endregion
