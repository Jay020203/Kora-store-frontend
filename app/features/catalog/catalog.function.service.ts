// #region Imports
import { APP_CONSTANTS } from "~/shared/constants/app.constants";
import { ProductSortEnum } from "~/shared/enums";

import type { CategoryCount, Product } from "./catalog.types";
// #endregion

// #region Catalog Constants
export const PRODUCT_SORT_OPTIONS: Array<{
  value: ProductSortEnum;
  label: string;
}> = [
  { value: ProductSortEnum.NEWEST, label: "Newest first" },
  { value: ProductSortEnum.PRICE_ASC, label: "Price: Low to High" },
  { value: ProductSortEnum.PRICE_DESC, label: "Price: High to Low" },
  { value: ProductSortEnum.RATING_DESC, label: "Top rated" },
  { value: ProductSortEnum.NAME_ASC, label: "Name: A to Z" },
  { value: ProductSortEnum.NAME_DESC, label: "Name: Z to A" },
];
// #endregion

// #region Catalog Function Service
export const catalogFunctionService = {
  isOutOfStock(product: Product): boolean {
    return !product.available || product.stock <= 0;
  },

  isLowStock(product: Product): boolean {
    return (
      !this.isOutOfStock(product) &&
      product.stock <= APP_CONSTANTS.LowStockThreshold
    );
  },

  getCategoryDisplayName(
    categories: CategoryCount[],
    slug: string,
    fallback = "All Products",
  ): string {
    return categories.find((cat) => cat.slug === slug)?.name ?? (slug || fallback);
  },

  parseSortOption(rawSort: string | null): ProductSortEnum {
    const values = Object.values(ProductSortEnum) as string[];
    if (rawSort && values.includes(rawSort)) {
      return rawSort as ProductSortEnum;
    }
    return ProductSortEnum.NEWEST;
  },
};
// #endregion
