// #region Imports
import { useState } from "react";
import { useNavigate } from "react-router";

import { useAddresses } from "~/features/account";
import { useCart } from "~/features/cart";
import { ApiError, getErrorMessage } from "~/shared/api";
import { APP_CONSTANTS } from "~/shared/constants/app.constants";
import { PaymentMethodEnum } from "~/shared/enums";
import { useSecondsUntil } from "~/shared/hooks/useSecondsUntil";
import { createIdempotencyKey } from "~/shared/utils/format";

import { useCreateQuote, usePlaceOrder } from "./orders.tanstack.query.hook";
import type { Quote } from "./orders.types";
// #endregion

// #region Types
interface ActiveQuote {
  quote: Quote;
  expiresAt: number;
  /** Reused for every attempt to order this quote, so retries cannot duplicate it. */
  idempotencyKey: string;
}
// #endregion

// #region Constants
const UNCONFIRMED_ORDER_MESSAGE =
  "We could not confirm your order. Select “Place order” to try again; it will not be placed twice. If the quote expires first, check your order history before requesting a new one.";
// #endregion

// #region Hook
export function useCheckout() {
  const navigate = useNavigate();
  const cartQuery = useCart();
  const addressesQuery = useAddresses();
  const createQuote = useCreateQuote();
  const placeOrder = usePlaceOrder();

  const [chosenAddressId, setChosenAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState(
    PaymentMethodEnum.CASH_ON_DELIVERY,
  );
  const [activeQuote, setActiveQuote] = useState<ActiveQuote | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const secondsLeft = useSecondsUntil(activeQuote?.expiresAt ?? null);
  const selectedAddressId = chosenAddressId ?? addressesQuery.data?.[0]?.id ?? null;

  function selectAddress(addressId: number) {
    setChosenAddressId(addressId);
    setActiveQuote(null);
    setCheckoutError(null);
  }

  async function requestQuote() {
    if (selectedAddressId === null) return;
    setCheckoutError(null);
    try {
      const quote = await createQuote.mutateAsync(selectedAddressId);
      const lifetimeSeconds =
        quote.expiresIn || APP_CONSTANTS.DefaultQuoteExpirySeconds;
      setActiveQuote({
        quote,
        expiresAt: Date.now() + lifetimeSeconds * 1000,
        idempotencyKey: createIdempotencyKey(),
      });
    } catch (error) {
      setActiveQuote(null);
      setCheckoutError(getErrorMessage(error, "Could not validate checkout quote."));
      void cartQuery.refetch();
    }
  }

  async function submitOrder() {
    if (!activeQuote || selectedAddressId === null) return;
    setCheckoutError(null);
    try {
      const order = await placeOrder.mutateAsync({
        addressId: selectedAddressId,
        quoteToken: activeQuote.quote.quoteToken,
        paymentMethod,
        idempotencyKey: activeQuote.idempotencyKey,
      });
      navigate(`/orders/${order.id}?placed=1`, { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.isTransient) {
        // The order may exist already. Keep the quote and key so a retry is safe.
        setCheckoutError(UNCONFIRMED_ORDER_MESSAGE);
        return;
      }
      setActiveQuote(null);
      setCheckoutError(getErrorMessage(error, "Order could not be placed."));
      void cartQuery.refetch();
    }
  }

  return {
    cartQuery,
    addressesQuery,
    selectedAddressId,
    selectAddress,
    paymentMethod,
    setPaymentMethod,
    quote: activeQuote?.quote ?? null,
    secondsLeft,
    isQuoteExpired: activeQuote !== null && secondsLeft === 0,
    isQuoting: createQuote.isPending,
    isPlacingOrder: placeOrder.isPending,
    checkoutError,
    requestQuote,
    submitOrder,
  };
}
// #endregion
