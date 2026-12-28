import type { User } from "~/features/auth/types";
import { apiClient } from "~/shared/api";
import type { ApiSuccess } from "~/shared/types/api";
import type { Address, AddressInput, ProfilePatch } from "./types";

export const accountApi = {
  async updateProfile(patch: ProfilePatch): Promise<User> {
    const { data } = await apiClient.patch<ApiSuccess<User>>("/users/me", patch);
    return data.data;
  },

  async getAddresses(): Promise<Address[]> {
    const { data } = await apiClient.get<ApiSuccess<Address[]>>("/addresses");
    return data.data;
  },

  async createAddress(input: AddressInput): Promise<Address> {
    const { data } = await apiClient.post<ApiSuccess<Address>>("/addresses", input);
    return data.data;
  },

  async updateAddress(id: number, input: AddressInput): Promise<Address> {
    const { data } = await apiClient.put<ApiSuccess<Address>>(`/addresses/${id}`, input);
    return data.data;
  },

  async deleteAddress(id: number): Promise<void> {
    await apiClient.delete(`/addresses/${id}`);
  },
};
