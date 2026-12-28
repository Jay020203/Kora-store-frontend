// #region Imports
import * as yup from "yup";

import { VALIDATION_CONSTANTS } from "~/shared/constants/app.constants";

import type { PriceFilterValues, SearchFormValues } from "./catalog.types";
// #endregion

// #region Catalog Validation Schemas
export const searchSchema: yup.ObjectSchema<SearchFormValues> = yup.object({
  query: yup
    .string()
    .max(
      VALIDATION_CONSTANTS.SearchMaxLength,
      `Search query cannot exceed ${VALIDATION_CONSTANTS.SearchMaxLength} characters.`,
    )
    .default(""),
});

export const priceFilterSchema: yup.ObjectSchema<PriceFilterValues> = yup.object({
  minPrice: yup
    .string()
    .trim()
    .default("")
    .test("valid-min", "Min price must be a non-negative number.", (value) => {
      if (!value) return true;
      const num = Number(value);
      return Number.isFinite(num) && num >= 0;
    }),
  maxPrice: yup
    .string()
    .trim()
    .default("")
    .test("valid-max", "Max price must be a non-negative number.", (value) => {
      if (!value) return true;
      const num = Number(value);
      return Number.isFinite(num) && num >= 0;
    })
    .test(
      "min-lte-max",
      "Max price must be greater than or equal to min price.",
      function (maxVal) {
        const minVal = this.parent.minPrice as string | undefined;
        if (!maxVal || !minVal) return true;
        const min = Number(minVal);
        const max = Number(maxVal);
        if (!Number.isFinite(min) || !Number.isFinite(max)) return true;
        return max >= min;
      },
    ),
});
// #endregion
