// #region Imports
import * as yup from "yup";

import { PaymentMethodEnum } from "~/shared/enums";
// #endregion

// #region Order Validation Schemas
export const checkoutQuoteSchema = yup.object({
  addressId: yup
    .number()
    .integer()
    .positive()
    .required("Please select a delivery address."),
});

export const placeOrderSchema = yup.object({
  addressId: yup.number().integer().positive().required(),
  quoteToken: yup.string().trim().required("A valid quote is required."),
  paymentMethod: yup
    .mixed<PaymentMethodEnum>()
    .oneOf(Object.values(PaymentMethodEnum))
    .required("Please select a payment method."),
});
// #endregion
