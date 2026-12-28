// #region Imports
import { APP_CONSTANTS } from "~/shared/constants/app.constants";

import type { Cart, DemoCouponOption } from "./cart.types";
// #endregion

// #region Cart Constants
export const DEMO_COUPONS: DemoCouponOption[] = [
  { code: "WELCOME10", note: "10% off" },
  { code: "SAVE20", note: "20% off ₹3,000+" },
  { code: "EXPIRED10", note: "Test expired" },
];
// #endregion

// #region Cart Function Service
export const cartFunctionService = {
  getShippingProgress(cart: Cart): {
    remainingForFreeShipping: number;
    progressPercent: number;
  } {
    const afterDiscount = Math.max(0, cart.totals.subtotal - cart.totals.discount);
    const remainingForFreeShipping = Math.max(
      0,
      APP_CONSTANTS.FreeShippingThresholdInr - afterDiscount,
    );
    const progressPercent = Math.min(
      100,
      (afterDiscount / APP_CONSTANTS.FreeShippingThresholdInr) * 100,
    );
    return { remainingForFreeShipping, progressPercent };
  },

  getMaxAllowedQuantity(availableStock: number): number {
    return Math.min(APP_CONSTANTS.MaxCartItemQuantity, Math.max(0, availableStock));
  },
};
// #endregion
