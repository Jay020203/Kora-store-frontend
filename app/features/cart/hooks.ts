import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "~/features/auth/AuthContext";
import { getErrorMessage, queryKeys } from "~/shared/api";
import { useToast } from "~/shared/components/ToastProvider";
import { cartApi } from "./api";

export function useCart() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.cart.current(),
    queryFn: () => cartApi.getCart(),
    enabled: isAuthenticated,
    staleTime: 0,
  });
}

export function useAddToCart() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ productId, quantity = 1 }: { productId: number; quantity?: number }) =>
      cartApi.addItem(productId, quantity),
    onSuccess: (cart) => {
      qc.setQueryData(queryKeys.cart.current(), cart);
      toast.success("Added to your cart");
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
    mutationFn: ({ productId, quantity }: { productId: number; quantity: number }) =>
      cartApi.updateItemQuantity(productId, quantity),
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
    mutationFn: (productId: number) => cartApi.removeItem(productId),
    onSuccess: (cart) => {
      qc.setQueryData(queryKeys.cart.current(), cart);
      toast.info("Item removed from cart");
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
    mutationFn: () => cartApi.clearCart(),
    onSuccess: (cart) => {
      qc.setQueryData(queryKeys.cart.current(), cart);
      toast.info("Cart cleared");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not clear cart."));
    },
  });
}

export function useApplyCoupon() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (code: string) => cartApi.applyCoupon(code),
    onSuccess: (cart) => {
      qc.setQueryData(queryKeys.cart.current(), cart);
      toast.success(`Coupon ${cart.coupon?.code ?? ""} applied`);
    },
  });
}

export function useRemoveCoupon() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: () => cartApi.removeCoupon(),
    onSuccess: (cart) => {
      qc.setQueryData(queryKeys.cart.current(), cart);
      toast.info("Coupon removed");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not remove coupon."));
    },
  });
}
