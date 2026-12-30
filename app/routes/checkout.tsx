// #region Imports
import { useState } from "react";
import { Link } from "react-router";
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

import { useCreateAddress, type AddressInput } from "~/features/account";
import { AddressFormModal } from "~/features/account/AddressFormModal";
import { AddressPicker } from "~/features/account/AddressPicker";
import { useAuth } from "~/features/auth";
import { PaymentMethodPicker } from "~/features/orders/PaymentMethodPicker";
import { QuoteReview } from "~/features/orders/QuoteReview";
import { useCheckout } from "~/features/orders/useCheckout";
import { ProtectedRoute } from "~/shared/components/ProtectedRoute";
import {
  EmptyState,
  ErrorState,
  PageLoader,
} from "~/shared/components/StateViews";
import { TotalsSummary } from "~/shared/components/TotalsSummary";
import { formatINR } from "~/shared/utils/format";

import type { Route } from "./+types/checkout";
// #endregion

// #region Route Meta
export function meta({}: Route.MetaArgs) {
  return [{ title: "Checkout — Kora Store" }];
}
// #endregion

// #region Content Component
function CheckoutContent() {
  const { user } = useAuth();
  const checkout = useCheckout();
  const createAddress = useCreateAddress();
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  const { cartQuery, addressesQuery, quote, isQuoteExpired } = checkout;
  const cart = cartQuery.data;
  const addresses = addressesQuery.data;

  if (cartQuery.isLoading || addressesQuery.isLoading) {
    return <PageLoader label="Preparing checkout..." />;
  }

  if (!cart) {
    return (
      <ErrorState
        title="Could not load cart for checkout"
        error={cartQuery.error}
        onRetry={() => void cartQuery.refetch()}
      />
    );
  }

  if (!addresses) {
    return (
      <ErrorState
        title="Could not load your delivery addresses"
        error={addressesQuery.error}
        onRetry={() => void addressesQuery.refetch()}
      />
    );
  }

  // With a quote in hand, an empty cart can mean the order was just placed.
  if (cart.items.length === 0 && !quote) {
    return (
      <EmptyState
        icon={<ShoppingBag size={28} />}
        title="Nothing to check out yet"
        description="Add items to your shopping cart before proceeding to checkout."
        action={
          <Link to="/" className="btn btn--primary">
            Browse products
          </Link>
        }
      />
    );
  }

  const hasStockIssues = cart.issues.length > 0;
  const isBusy = checkout.isQuoting || checkout.isPlacingOrder;

  async function handleAddAddress(input: AddressInput) {
    const created = await createAddress.mutateAsync(input);
    checkout.selectAddress(created.id);
  }

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-header__title">Checkout</h1>
          <p className="page-header__subtitle">
            Simulated payment only — no real card details are collected.
          </p>
        </div>
        <Link to="/cart" className="btn btn--ghost btn--sm">
          Back to cart
        </Link>
      </header>

      <ol className="stepper" aria-label="Checkout progress">
        <li className={`stepper__item ${quote ? "is-done" : "is-active"}`}>
          <span className="stepper__num">
            {quote ? <CheckCircle2 size={14} aria-hidden="true" /> : "1"}
          </span>
          <span>Delivery &amp; Payment</span>
        </li>
        <li className={`stepper__item${quote ? " is-active" : ""}`}>
          <span className="stepper__num">2</span>
          <span>Review Quote &amp; Place Order</span>
        </li>
      </ol>

      {checkout.checkoutError && (
        <div className="alert alert--error mb-md" role="alert">
          <AlertTriangle size={18} className="alert__icon" aria-hidden="true" />
          <div>
            <strong>Checkout needs attention</strong>
            <div className="text-xs alert__detail">{checkout.checkoutError}</div>
          </div>
        </div>
      )}

      {hasStockIssues && (
        <div className="alert alert--warning mb-md" role="alert">
          <AlertTriangle size={18} className="alert__icon" aria-hidden="true" />
          <span>
            Some items in your cart exceed available stock.{" "}
            <Link to="/cart" className="link-underline">
              Update your cart
            </Link>{" "}
            before requesting a quote.
          </span>
        </div>
      )}

      <div className="split-layout">
        <div className="stack-lg">
          <section className="card card--padded stack-md" aria-labelledby="address-step">
            <div className="row-between">
              <h2 id="address-step" className="card-heading">
                <span className="inline-gap">
                  <MapPin size={18} className="icon-brand" aria-hidden="true" />
                  1. Delivery address
                </span>
              </h2>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                disabled={isBusy}
                onClick={() => setIsAddressModalOpen(true)}
              >
                <Plus size={14} aria-hidden="true" />
                Add new
              </button>
            </div>
            <AddressPicker
              addresses={addresses}
              selectedId={checkout.selectedAddressId}
              onSelect={checkout.selectAddress}
              disabled={isBusy}
            />
          </section>

          <section className="card card--padded stack-md" aria-labelledby="payment-step">
            <h2 id="payment-step" className="card-heading">
              2. Simulated payment method
            </h2>
            <PaymentMethodPicker
              value={checkout.paymentMethod}
              onChange={checkout.setPaymentMethod}
              disabled={isBusy}
            />
          </section>

          {quote && <QuoteReview quote={quote} secondsLeft={checkout.secondsLeft} />}
        </div>

        <aside className="split-layout__sticky">
          <section
            className="card card--padded stack-md"
            aria-labelledby="checkout-summary"
          >
            <h2 id="checkout-summary" className="card-heading--sm">
              {quote ? "Quoted total" : "Cart estimate"}
            </h2>

            <TotalsSummary
              totals={quote?.totals ?? cart.totals}
              totalLabel="Total (INR)"
            />

            {quote && !isQuoteExpired ? (
              <div className="stack-sm">
                <button
                  type="button"
                  className="btn btn--accent btn--lg btn--block"
                  disabled={isBusy}
                  onClick={() => void checkout.submitOrder()}
                >
                  {checkout.isPlacingOrder ? (
                    <span className="spinner" aria-hidden="true" />
                  ) : (
                    <ShieldCheck size={18} aria-hidden="true" />
                  )}
                  Place order · {formatINR(quote.totals.total)}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm btn--block"
                  disabled={isBusy}
                  onClick={() => void checkout.requestQuote()}
                >
                  Refresh quote
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn--primary btn--lg btn--block"
                disabled={
                  checkout.selectedAddressId === null || hasStockIssues || isBusy
                }
                onClick={() => void checkout.requestQuote()}
              >
                {checkout.isQuoting ? (
                  <span className="spinner" aria-hidden="true" />
                ) : (
                  <RefreshCw size={17} aria-hidden="true" />
                )}
                {isQuoteExpired ? "Refresh expired quote" : "Validate & get quote"}
              </button>
            )}

            <p className="muted-text text-xs text-center">
              Protected with an idempotency key to prevent duplicate charges or orders.
            </p>
          </section>
        </aside>
      </div>

      <AddressFormModal
        open={isAddressModalOpen}
        defaultRecipient={user?.name}
        defaultPhone={user?.phone}
        isSaving={createAddress.isPending}
        onClose={() => setIsAddressModalOpen(false)}
        onSubmit={handleAddAddress}
      />
    </>
  );
}
// #endregion

// #region Page Component
export default function CheckoutPage() {
  return (
    <div className="container">
      <ProtectedRoute>
        <CheckoutContent />
      </ProtectedRoute>
    </div>
  );
}
// #endregion
