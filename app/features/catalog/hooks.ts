import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys, type ProductQueryParams } from "~/shared/api";
import { catalogApi } from "./api";

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: () => catalogApi.getCategories(),
    staleTime: 5 * 60_000,
  });
}

export function useProducts(params: ProductQueryParams) {
  return useQuery({
    queryKey: queryKeys.products.list(params),
    queryFn: () => catalogApi.getProducts(params),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

export function useProduct(productId: number) {
  return useQuery({
    queryKey: queryKeys.products.detail(productId),
    queryFn: () => catalogApi.getProductById(productId),
    enabled: Number.isFinite(productId) && productId > 0,
    staleTime: 30_000,
  });
}
