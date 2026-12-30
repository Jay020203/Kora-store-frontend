// #region Imports
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { queryKeys, type ProductQueryParams } from "~/shared/api";
import { APP_CONSTANTS } from "~/shared/constants/app.constants";

import { catalogApiService } from "./catalog.api.service";
// #endregion

// #region Catalog Query Hooks
export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: () => catalogApiService.getCategories(),
    staleTime: APP_CONSTANTS.CategoriesStaleTimeMs,
  });
}

export function useProducts(
  params: ProductQueryParams,
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: queryKeys.products.list(params),
    queryFn: () => catalogApiService.getProducts(params),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: APP_CONSTANTS.ProductsStaleTimeMs,
  });
}

export function useProduct(productId: number) {
  return useQuery({
    queryKey: queryKeys.products.detail(productId),
    queryFn: () => catalogApiService.getProductById(productId),
    enabled: Number.isFinite(productId) && productId > 0,
    staleTime: APP_CONSTANTS.ProductDetailStaleTimeMs,
  });
}
// #endregion
