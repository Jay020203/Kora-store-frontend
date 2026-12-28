// #region Imports
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "~/features/auth/AuthContext";
import { getErrorMessage, queryKeys } from "~/shared/api";
import { useToast } from "~/shared/components/ToastProvider";

import { cartApiService } from "./cart.api.service";
// #endregion

// #region Cart Query Hooks
export function useCart() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.cart.current(),
    queryFn: () => cartApiService.getCart(),
    enabled: isAuthenticated,
    staleTime: 0,
  });
}

export function useAddToCart() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({
      productId,
      quantity = 1,
    }: {
      productId: number;
      quantity?: number;
    }) => cartApiService.addItem(productId, quantity),
    onSuccess: (cart) => {
      qc.setQueryData(queryKeys.cart.current(), cart);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not add item to cart."));
    },
  });
}

export function useUpdateCartQuantity() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({
      productId,
      quantity,
    }: {
      productId: number;
      quantity: number;
    }) => cartApiService.updateItemQuantity(productId, quantity),
    onSuccess: (cart) => {
      qc.setQueryData(queryKeys.cart.current(), cart);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not update quantity."));
      void qc.invalidateQueries({ queryKey: queryKeys.cart.current() });
    },
  });
}

export function useRemoveCartItem() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (productId: number) => cartApiService.removeItem(productId),
    onSuccess: (cart) => {
      qc.setQueryData(queryKeys.cart.current(), cart);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not remove item."));
    },
  });
}

export function useClearCart() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: () => cartApiService.clearCart(),
    onSuccess: (cart) => {
      qc.setQueryData(queryKeys.cart.current(), cart);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not clear cart."));
    },
  });
}

export function useApplyCoupon() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (code: string) => cartApiService.applyCoupon(code),
    onSuccess: (cart) => {
      qc.setQueryData(queryKeys.cart.current(), cart);
    },
  });
}

export function useRemoveCoupon() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: () => cartApiService.removeCoupon(),
    onSuccess: (cart) => {
      qc.setQueryData(queryKeys.cart.current(), cart);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not remove coupon."));
    },
  });
}
// #endregion
