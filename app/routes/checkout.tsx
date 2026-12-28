// #region Imports
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

import { getErrorMessage } from "~/shared/api";
import { APP_CONSTANTS } from "~/shared/constants/app.constants";
import { PaymentMethodEnum } from "~/shared/enums";
import { ProtectedRoute } from "~/shared/components/ProtectedRoute";
import {
  EmptyState,
  ErrorState,
  PageLoader,
} from "~/shared/components/StateViews";
import { resolveAssetUrl } from "~/shared/config/env";
import {
  createIdempotencyKey,
  formatCountdown,
  formatINR,
} from "~/shared/utils/format";
import { useAddresses, useCreateAddress } from "~/features/account";
import { AddressFormModal } from "~/features/account/AddressFormModal";
import { useAuth } from "~/features/auth";
import { useCart } from "~/features/cart";
import { useCreateQuote, usePlaceOrder, type Quote } from "~/features/orders";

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
  const navigate = useNavigate();

  const cartQuery = useCart();
  const addressesQuery = useAddresses();
  const createAddress = useCreateAddress();
  const createQuote = useCreateQuote();
  const placeOrder = usePlaceOrder();

  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodEnum>(
    PaymentMethodEnum.CASH_ON_DELIVERY,
  );
  const [addressModalOpen, setAddressModalOpen] = useState(false);

  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteSecondsLeft, setQuoteSecondsLeft] = useState(0);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() =>
    createIdempotencyKey(),
  );
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const addresses = addressesQuery.data ?? [];
  const cart = cartQuery.data;

  useEffect(() => {
    if (!selectedAddressId && addresses.length > 0) {
      setSelectedAddressId(addresses[0].id);
    }
  }, [addresses, selectedAddressId]);

  useEffect(() => {
    if (!quote || quoteSecondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setQuoteSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quote, quoteSecondsLeft]);

  if (cartQuery.isLoading || addressesQuery.isLoading) {
    return <PageLoader label="Preparing checkout..." />;
  }

  if (cartQuery.isError) {
    return (
      <ErrorState
        title="Could not load cart for checkout"
        error={cartQuery.error}
        onRetry={() => void cartQuery.refetch()}
      />
    );
  }

  if (!cart || cart.items.length === 0) {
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

  const quoteExpired = Boolean(quote) && quoteSecondsLeft <= 0;

  async function handleGenerateQuote(addressId: number) {
    setCheckoutError(null);
    try {
      const nextQuote = await createQuote.mutateAsync(addressId);
      setQuote(nextQuote);
      setQuoteSecondsLeft(
        nextQuote.expiresIn || APP_CONSTANTS.DefaultQuoteExpirySeconds,
      );
      setIdempotencyKey(createIdempotencyKey());
    } catch (error) {
      setQuote(null);
      setCheckoutError(getErrorMessage(error, "Could not validate checkout quote."));
      void cartQuery.refetch();
    }
  }

  async function handlePlaceOrder() {
    if (!quote || !selectedAddressId) return;
    setCheckoutError(null);

    try {
      const order = await placeOrder.mutateAsync({
        addressId: selectedAddressId,
        quoteToken: quote.quoteToken,
        paymentMethod,
        idempotencyKey,
      });
      navigate(`/orders/${order.id}?placed=1`, { replace: true });
    } catch (error) {
      setCheckoutError(getErrorMessage(error, "Order could not be placed."));
      setQuote(null);
      setQuoteSecondsLeft(0);
      void cartQuery.refetch();
    }
  }

  const step = !quote ? 1 : 2;
  const totals = quote ? quote.totals : cart.totals;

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
        <li className={`stepper__item${step === 1 ? " is-active" : " is-done"}`}>
          <span className="stepper__num">
            {step > 1 ? <CheckCircle2 size={14} /> : "1"}
          </span>
          <span>Delivery &amp; Payment</span>
        </li>
        <li className={`stepper__item${step === 2 ? " is-active" : ""}`}>
          <span className="stepper__num">2</span>
          <span>Review Quote &amp; Place Order</span>
        </li>
      </ol>

      {checkoutError && (
        <div className="alert alert--error mb-md" role="alert">
          <AlertTriangle size={18} className="alert__icon" aria-hidden="true" />
          <div>
            <strong>Checkout needs attention</strong>
            <div className="text-xs alert__detail">{checkoutError}</div>
          </div>
        </div>
      )}

      {cart.issues.length > 0 && (
        <div className="alert alert--warning mb-md" role="alert">
          <AlertTriangle size={18} aria-hidden="true" />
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
                onClick={() => setAddressModalOpen(true)}
              >
                <Plus size={14} aria-hidden="true" />
                Add new
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="alert alert--info">
                <span>
                  You don&apos;t have a saved delivery address yet. Add one to continue.
                </span>
              </div>
            ) : (
              <div className="option-grid option-grid--2">
                {addresses.map((addr) => {
                  const selected = addr.id === selectedAddressId;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      className={`option-card${selected ? " is-selected" : ""}`}
                      onClick={() => {
                        setSelectedAddressId(addr.id);
                        setQuote(null);
                        setCheckoutError(null);
                      }}
                      aria-pressed={selected}
                    >
                      <div className="stack-xs">
                        <div className="inline-gap">
                          <span className="badge badge--brand">{addr.label}</span>
                          <strong>{addr.recipient}</strong>
                        </div>
                        <span className="muted-text text-xs">
                          {addr.line1}
                          {addr.line2 ? `, ${addr.line2}` : ""}
                        </span>
                        <span className="muted-text text-xs">
                          {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                        </span>
                        <span className="muted-text text-xs">Phone: {addr.phone}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="card card--padded stack-md" aria-labelledby="payment-step">
            <h2 id="payment-step" className="card-heading">
              2. Simulated payment method
            </h2>

            <div className="option-grid option-grid--2">
              <button
                type="button"
                className={`option-card${paymentMethod === PaymentMethodEnum.CASH_ON_DELIVERY ? " is-selected" : ""}`}
                onClick={() => setPaymentMethod(PaymentMethodEnum.CASH_ON_DELIVERY)}
                aria-pressed={paymentMethod === PaymentMethodEnum.CASH_ON_DELIVERY}
              >
                <Banknote size={22} className="icon-brand" aria-hidden="true" />
                <div className="stack-xs">
                  <strong>Cash on Delivery</strong>
                  <span className="muted-text text-xs">Pay when your order arrives.</span>
                </div>
              </button>

              <button
                type="button"
                className={`option-card${paymentMethod === PaymentMethodEnum.MOCK_CARD ? " is-selected" : ""}`}
                onClick={() => setPaymentMethod(PaymentMethodEnum.MOCK_CARD)}
                aria-pressed={paymentMethod === PaymentMethodEnum.MOCK_CARD}
              >
                <CreditCard size={22} className="icon-brand" aria-hidden="true" />
                <div className="stack-xs">
                  <strong>Mock Card (Simulated)</strong>
                  <span className="muted-text text-xs">
                    Instant simulated authorization. No card input needed.
                  </span>
                </div>
              </button>
            </div>
          </section>

          {quote && (
            <section className="card card--padded stack-md" aria-labelledby="quote-review">
              <div className="row-between">
                <h2 id="quote-review" className="card-heading">
                  3. Verified order quote
                </h2>
                <span
                  className={`quote-timer${
                    quoteExpired
                      ? " is-expired"
                      : quoteSecondsLeft < APP_CONSTANTS.QuoteWarningThresholdSeconds
                        ? " is-expiring"
                        : ""
                  }`}
                >
                  <Clock size={13} aria-hidden="true" />
                  {quoteExpired
                    ? "Quote expired"
                    : `Valid for ${formatCountdown(quoteSecondsLeft)}`}
                </span>
              </div>

              <p className="muted-text text-xs">
                Delivering to <strong>{quote.address.recipient}</strong> —{" "}
                {quote.address.line1}, {quote.address.city} {quote.address.postalCode}
              </p>

              <div>
                {quote.items.map((item) => (
                  <div key={item.productId} className="order-item-row">
                    <img
                      src={resolveAssetUrl(item.imageUrl)}
                      alt={item.title}
                      className="order-thumb order-thumb--lg"
                    />
                    <div>
                      <div className="order-item-row__title">{item.title}</div>
                      <div className="muted-text text-xs">
                        Qty {item.quantity} × {formatINR(item.unitPrice)}
                      </div>
                    </div>
                    <strong className="tabular-nums">{formatINR(item.lineTotal)}</strong>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="split-layout__sticky">
          <section className="card card--padded stack-md" aria-labelledby="checkout-summary">
            <h2 id="checkout-summary" className="card-heading--sm">
              {quote ? "Quoted total" : "Cart estimate"}
            </h2>

            <dl className="summary-list">
              <div className="summary-row">
                <dt>Subtotal</dt>
                <dd>{formatINR(totals.subtotal)}</dd>
              </div>
              {totals.discount > 0 && (
                <div className="summary-row summary-row--discount">
                  <dt>Discount</dt>
                  <dd>−{formatINR(totals.discount)}</dd>
                </div>
              )}
              <div className="summary-row">
                <dt>Shipping</dt>
                <dd>
                  {totals.shipping === 0 ? "Free" : formatINR(totals.shipping)}
                </dd>
              </div>
              <div className="summary-row summary-row--total">
                <dt>Total (INR)</dt>
                <dd>{formatINR(totals.total)}</dd>
              </div>
            </dl>

            {!quote || quoteExpired ? (
              <button
                type="button"
                className="btn btn--primary btn--lg btn--block"
                disabled={
                  !selectedAddressId ||
                  cart.issues.length > 0 ||
                  createQuote.isPending
                }
                onClick={() =>
                  selectedAddressId && void handleGenerateQuote(selectedAddressId)
                }
              >
                {createQuote.isPending ? (
                  <span className="spinner" aria-hidden="true" />
                ) : (
                  <RefreshCw size={17} aria-hidden="true" />
                )}
                {quoteExpired ? "Refresh expired quote" : "Validate & get quote"}
              </button>
            ) : (
              <div className="stack-sm">
                <button
                  type="button"
                  className="btn btn--accent btn--lg btn--block"
                  disabled={placeOrder.isPending}
                  onClick={() => void handlePlaceOrder()}
                >
                  {placeOrder.isPending ? (
                    <span className="spinner" aria-hidden="true" />
                  ) : (
                    <ShieldCheck size={18} aria-hidden="true" />
                  )}
                  Place order · {formatINR(quote.totals.total)}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm btn--block"
                  disabled={createQuote.isPending || placeOrder.isPending}
                  onClick={() =>
                    selectedAddressId && void handleGenerateQuote(selectedAddressId)
                  }
                >
                  Refresh quote
                </button>
              </div>
            )}

            <p className="muted-text text-xs text-center">
              Protected with an idempotency key to prevent duplicate charges or orders.
            </p>
          </section>
        </aside>
      </div>

      <AddressFormModal
        open={addressModalOpen}
        defaultRecipient={user?.name ?? ""}
        defaultPhone={user?.phone ?? ""}
        isSaving={createAddress.isPending}
        onClose={() => setAddressModalOpen(false)}
        onSubmit={async (input) => {
          const created = await createAddress.mutateAsync(input);
          setSelectedAddressId(created.id);
          setQuote(null);
        }}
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
