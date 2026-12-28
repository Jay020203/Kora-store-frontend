import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "~/features/auth/AuthContext";
import { getErrorMessage, queryKeys } from "~/shared/api";
import { useToast } from "~/shared/components/ToastProvider";
import { accountApi } from "./api";
import type { AddressInput, ProfilePatch } from "./types";

export function useUpdateProfile() {
  const { setUser } = useAuth();
  const toast = useToast();

  return useMutation({
    mutationFn: (patch: ProfilePatch) => accountApi.updateProfile(patch),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      toast.success("Profile updated");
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
    queryFn: () => accountApi.getAddresses(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
}

export function useCreateAddress() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (input: AddressInput) => accountApi.createAddress(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.addresses.list() });
      toast.success("Address added");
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
      accountApi.updateAddress(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.addresses.list() });
      toast.success("Address updated");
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
    mutationFn: (id: number) => accountApi.deleteAddress(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.addresses.list() });
      toast.info("Address deleted");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not delete address."));
    },
  });
}
