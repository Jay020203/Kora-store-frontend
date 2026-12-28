// #region Imports
import { apiClient, type ProductQueryParams } from "~/shared/api";

import type { ApiPaginatedSuccess, ApiSuccess } from "~/shared/types/api";

import type { CategoryCount, Product } from "./catalog.types";
// #endregion

// #region Constants
const CATALOG_ENDPOINTS = {
  Categories: "/categories",
  Products: "/products",
} as const;
// #endregion

// #region Catalog API Service
export const catalogApiService = {
  async getCategories(): Promise<CategoryCount[]> {
    const { data } = await apiClient.get<ApiSuccess<CategoryCount[]>>(
      CATALOG_ENDPOINTS.Categories,
    );
    return data.data;
  },

  async getProducts(
    params: ProductQueryParams,
  ): Promise<ApiPaginatedSuccess<Product>> {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== undefined && value !== null && value !== "",
      ),
    );
    const { data } = await apiClient.get<ApiPaginatedSuccess<Product>>(
      CATALOG_ENDPOINTS.Products,
      { params: cleaned },
    );
    return data;
  },

  async getProductById(id: number): Promise<Product> {
    const { data } = await apiClient.get<ApiSuccess<Product>>(
      `${CATALOG_ENDPOINTS.Products}/${id}`,
    );
    return data.data;
  },
};
// #endregion
