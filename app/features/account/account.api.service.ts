// #region Imports
import type { User } from "~/features/auth/auth.types";
import { apiClient } from "~/shared/api";

import type { ApiSuccess } from "~/shared/types/api";

import type { Address, AddressInput, ProfilePatch } from "./account.types";
// #endregion

// #region Constants
const ACCOUNT_ENDPOINTS = {
  Profile: "/users/me",
  Addresses: "/addresses",
} as const;
// #endregion

// #region Account API Service
export const accountApiService = {
  async updateProfile(patch: ProfilePatch): Promise<User> {
    const { data } = await apiClient.patch<ApiSuccess<User>>(
      ACCOUNT_ENDPOINTS.Profile,
      patch,
    );
    return data.data;
  },

  async getAddresses(): Promise<Address[]> {
    const { data } = await apiClient.get<ApiSuccess<Address[]>>(
      ACCOUNT_ENDPOINTS.Addresses,
    );
    return data.data;
  },

  async createAddress(input: AddressInput): Promise<Address> {
    const { data } = await apiClient.post<ApiSuccess<Address>>(
      ACCOUNT_ENDPOINTS.Addresses,
      input,
    );
    return data.data;
  },

  async updateAddress(id: number, input: AddressInput): Promise<Address> {
    const { data } = await apiClient.put<ApiSuccess<Address>>(
      `${ACCOUNT_ENDPOINTS.Addresses}/${id}`,
      input,
    );
    return data.data;
  },

  async deleteAddress(id: number): Promise<void> {
    await apiClient.delete(`${ACCOUNT_ENDPOINTS.Addresses}/${id}`);
  },
};
// #endregion
