import { useCallback } from "react";

import { useAuth, useLoginRedirect } from "~/features/auth";
import { useToast } from "~/shared/components/ToastProvider";

import { useAddToCart } from "./cart.tanstack.query.hook";

/** Adds a product to the cart, or asks the visitor to sign in first. */
export function useAddToCartAction(productId: number) {
  const { isAuthenticated } = useAuth();
  const redirectToLogin = useLoginRedirect();
  const toast = useToast();
  const { mutate, isPending } = useAddToCart();

  const addToCart = useCallback(
    (quantity: number) => {
      if (!isAuthenticated) {
        redirectToLogin();
        return;
      }
      mutate(
        { productId, quantity },
        { onSuccess: () => toast.success("Added to cart") },
      );
    },
    [isAuthenticated, redirectToLogin, mutate, productId, toast],
  );

  return { addToCart, isAdding: isPending };
}
