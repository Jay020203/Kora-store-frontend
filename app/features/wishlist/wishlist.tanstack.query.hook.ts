// #region Imports
import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "~/features/auth/AuthContext";
import { getErrorMessage, queryKeys } from "~/shared/api";
import { useToast } from "~/shared/components/ToastProvider";
import { APP_CONSTANTS } from "~/shared/constants/app.constants";

import { wishlistApiService } from "./wishlist.api.service";
import type { WishlistItem } from "./wishlist.types";
// #endregion

// #region Wishlist Query Hooks
export function useWishlist() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.wishlist.list(),
    queryFn: () => wishlistApiService.getWishlist(),
    enabled: isAuthenticated,
    staleTime: APP_CONSTANTS.WishlistStaleTimeMs,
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
    mutationFn: ({
      product,
      saved,
    }: {
      product: WishlistItem;
      saved: boolean;
    }) => (saved ? wishlistApiService.remove(product.id) : wishlistApiService.add(product.id)),
    onSuccess: (items) => {
      if (Array.isArray(items)) {
        qc.setQueryData(queryKeys.wishlist.list(), items);
      } else {
        void qc.invalidateQueries({ queryKey: queryKeys.wishlist.list() });
      }
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not update wishlist."));
    },
  });
}
// #endregion
