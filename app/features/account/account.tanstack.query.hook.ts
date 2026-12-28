// #region Imports
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "~/features/auth/AuthContext";
import { getErrorMessage, queryKeys } from "~/shared/api";
import { useToast } from "~/shared/components/ToastProvider";
import { APP_CONSTANTS } from "~/shared/constants/app.constants";

import { accountApiService } from "./account.api.service";
import type { AddressInput, ProfilePatch } from "./account.types";
// #endregion

// #region Account Query Hooks
export function useUpdateProfile() {
  const { setUser } = useAuth();
  const toast = useToast();

  return useMutation({
    mutationFn: (patch: ProfilePatch) => accountApiService.updateProfile(patch),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not update profile."));
    },
  });
}

export function useAddresses() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.addresses.list(),
    queryFn: () => accountApiService.getAddresses(),
    enabled: isAuthenticated,
    staleTime: APP_CONSTANTS.AddressesStaleTimeMs,
  });
}

export function useCreateAddress() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (input: AddressInput) => accountApiService.createAddress(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.addresses.list() });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not add address."));
    },
  });
}

export function useUpdateAddress() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: AddressInput }) =>
      accountApiService.updateAddress(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.addresses.list() });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not update address."));
    },
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (id: number) => accountApiService.deleteAddress(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.addresses.list() });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not delete address."));
    },
  });
}
// #endregion
