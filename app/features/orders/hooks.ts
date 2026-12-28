import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage, queryKeys, type OrderQueryParams } from "~/shared/api";
import { useToast } from "~/shared/components/ToastProvider";
import { ordersApi } from "./api";
import type { PlaceOrderInput } from "./types";

export function useCreateQuote() {
  return useMutation({
    mutationFn: (addressId: number) => ordersApi.createQuote(addressId),
  });
}

export function usePlaceOrder() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (input: PlaceOrderInput) => ordersApi.placeOrder(input),
    onSuccess: (order) => {
      qc.setQueryData(queryKeys.orders.detail(order.id), order);
      void Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.cart.all }),
        qc.invalidateQueries({ queryKey: queryKeys.orders.all }),
        qc.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
      toast.success(`Order #${order.id} confirmed!`);
    },
  });
}

export function useOrders(params: OrderQueryParams) {
  return useQuery({
    queryKey: queryKeys.orders.list(params),
    queryFn: () => ordersApi.getOrders(params),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
}

export function useOrder(orderId: number) {
  return useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    queryFn: () => ordersApi.getOrderById(orderId),
    enabled: Number.isFinite(orderId) && orderId > 0,
    staleTime: 15_000,
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (orderId: number) => ordersApi.cancelOrder(orderId),
    onSuccess: (order) => {
      qc.setQueryData(queryKeys.orders.detail(order.id), order);
      void Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.orders.all }),
        qc.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
      toast.info(`Order #${order.id} cancelled and stock restored.`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not cancel order."));
      void qc.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });
}
