// #region Imports
import * as yup from "yup";
// #endregion

// #region Wishlist Validation Schemas
export const wishlistProductIdSchema = yup.object({
  productId: yup.number().integer().positive().required("Product ID is required."),
});
// #endregion
