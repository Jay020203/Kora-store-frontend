import { apiClient, type ProductQueryParams } from "~/shared/api";
import type { ApiPaginatedSuccess, ApiSuccess } from "~/shared/types/api";
import type { CategoryCount, Product } from "./types";

export const catalogApi = {
  async getCategories(): Promise<CategoryCount[]> {
    const { data } = await apiClient.get<ApiSuccess<CategoryCount[]>>("/categories");
    return data.data;
  },

  async getProducts(params: ProductQueryParams): Promise<ApiPaginatedSuccess<Product>> {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== undefined && value !== null && value !== "",
      ),
    );
    const { data } = await apiClient.get<ApiPaginatedSuccess<Product>>("/products", {
      params: cleaned,
    });
    return data;
  },

  async getProductById(id: number): Promise<Product> {
    const { data } = await apiClient.get<ApiSuccess<Product>>(`/products/${id}`);
    return data.data;
  },
};
