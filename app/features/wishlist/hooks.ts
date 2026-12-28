import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "~/features/auth/AuthContext";
import type { Product } from "~/features/catalog/types";
import { getErrorMessage, queryKeys } from "~/shared/api";
import { useToast } from "~/shared/components/ToastProvider";
import { wishlistApi } from "./api";

export function useWishlist() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.wishlist.list(),
    queryFn: () => wishlistApi.getWishlist(),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });
}

export function useWishlistIds(): Set<number> {
  const { data } = useWishlist();
  return useMemo(() => new Set((data ?? []).map((item) => item.id)), [data]);
}

export function useToggleWishlist() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ product, saved }: { product: Product; saved: boolean }) =>
      saved ? wishlistApi.remove(product.id) : wishlistApi.add(product.id),
    onSuccess: (items, { saved }) => {
      // Backend may return updated array or { items } — handle safely.
      if (Array.isArray(items)) {
        qc.setQueryData(queryKeys.wishlist.list(), items);
      } else {
        void qc.invalidateQueries({ queryKey: queryKeys.wishlist.list() });
      }
      toast.info(saved ? "Removed from wishlist" : "Saved to wishlist");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not update wishlist."));
    },
  });
}
