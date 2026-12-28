// #region Imports
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { getErrorMessage, queryKeys, type OrderQueryParams } from "~/shared/api";
import { useToast } from "~/shared/components/ToastProvider";
import { APP_CONSTANTS } from "~/shared/constants/app.constants";

import { ordersApiService } from "./orders.api.service";
import type { PlaceOrderInput } from "./orders.types";
// #endregion

// #region Orders Query Hooks
export function useCreateQuote() {
  return useMutation({
    mutationFn: (addressId: number) => ordersApiService.createQuote(addressId),
  });
}

export function usePlaceOrder() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (input: PlaceOrderInput) => ordersApiService.placeOrder(input),
    onSuccess: (order) => {
      qc.setQueryData(queryKeys.orders.detail(order.id), order);
      void Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.cart.all }),
        qc.invalidateQueries({ queryKey: queryKeys.orders.all }),
        qc.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
    },
  });
}

export function useOrders(params: OrderQueryParams) {
  return useQuery({
    queryKey: queryKeys.orders.list(params),
    queryFn: () => ordersApiService.getOrders(params),
    placeholderData: keepPreviousData,
    staleTime: APP_CONSTANTS.OrdersStaleTimeMs,
  });
}

export function useOrder(orderId: number) {
  return useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    queryFn: () => ordersApiService.getOrderById(orderId),
    enabled: Number.isFinite(orderId) && orderId > 0,
    staleTime: APP_CONSTANTS.OrdersStaleTimeMs,
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (orderId: number) => ordersApiService.cancelOrder(orderId),
    onSuccess: (order) => {
      qc.setQueryData(queryKeys.orders.detail(order.id), order);
      void Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.orders.all }),
        qc.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not cancel order."));
      void qc.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });
}
// #endregion
