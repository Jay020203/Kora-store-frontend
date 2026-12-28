import * as yup from "yup";
import type { PriceFilterValues, SearchFormValues } from "./types";

export const searchSchema: yup.ObjectSchema<SearchFormValues> = yup.object({
  query: yup.string().max(100, "Search query is too long.").default(""),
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
