// #region Imports
import * as yup from "yup";

import { VALIDATION_CONSTANTS } from "~/shared/constants/app.constants";

import type { CouponFormValues } from "./cart.types";
// #endregion

// #region Cart Form Schemas
export const couponSchema: yup.ObjectSchema<CouponFormValues> = yup.object({
  code: yup
    .string()
    .trim()
    .uppercase()
    .required("Please enter a coupon code.")
    .min(
      VALIDATION_CONSTANTS.CouponMinLength,
      `Coupon code must be at least ${VALIDATION_CONSTANTS.CouponMinLength} characters.`,
    )
    .max(
      VALIDATION_CONSTANTS.CouponMaxLength,
      `Coupon code cannot exceed ${VALIDATION_CONSTANTS.CouponMaxLength} characters.`,
    )
    .matches(
      VALIDATION_CONSTANTS.CouponCodeRegex,
      "Use only letters, numbers, - or _.",
    ),
});
// #endregion
