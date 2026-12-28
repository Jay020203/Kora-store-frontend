import * as yup from "yup";
import type { CouponFormValues } from "./types";

export const couponSchema: yup.ObjectSchema<CouponFormValues> = yup.object({
  code: yup
    .string()
    .trim()
    .uppercase()
    .required("Please enter a coupon code.")
    .min(3, "Coupon code must be at least 3 characters.")
    .max(32, "Coupon code is too long.")
    .matches(/^[A-Z0-9_-]+$/, "Use only letters, numbers, - or _."),
});
