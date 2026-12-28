// #region Imports
import { useState } from "react";
import { Link } from "react-router";
import {
  AlertTriangle,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";

import { APP_CONSTANTS } from "~/shared/constants/app.constants";
import { ConfirmDialog } from "~/shared/components/ConfirmDialog";
import { ProtectedRoute } from "~/shared/components/ProtectedRoute";
import {
  EmptyState,
  ErrorState,
  PageLoader,
} from "~/shared/components/StateViews";
import { resolveAssetUrl } from "~/shared/config/env";
import { formatINR } from "~/shared/utils/format";
import {
  cartFunctionService,
  useCart,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartQuantity,
} from "~/features/cart";
import { CouponBox } from "~/features/cart/CouponBox";

import type { Route } from "./+types/cart";
// #endregion

// #region Route Meta
export function meta({}: Route.MetaArgs) {
  return [{ title: "Shopping Cart — Kora Store" }];
}
// #endregion

// #region Content Component
function CartContent() {
  const cartQuery = useCart();
  const updateQty = useUpdateCartQuantity();
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  if (cartQuery.isLoading) return <PageLoader label="Loading your cart..." />;
  if (cartQuery.isError) {
    return (
      <ErrorState
        title="Could not load cart"
        error={cartQuery.error}
        onRetry={() => void cartQuery.refetch()}
      />
    );
  }

  const cart = cartQuery.data;
  if (!cart || cart.items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag size={28} />}
        title="Your shopping cart is empty"
        description="Browse our catalog to add everyday essentials, electronics, apparel, and more."
        action={
          <Link to="/" className="btn btn--primary">
            Start shopping
          </Link>
        }
      />
    );
  }

  const issueMap = new Map(cart.issues.map((issue) => [issue.productId, issue]));
  const hasStockIssues = cart.issues.length > 0;
  const { remainingForFreeShipping, progressPercent } =
    cartFunctionService.getShippingProgress(cart);

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-header__title">Shopping cart</h1>
          <p className="page-header__subtitle">
            {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"} · Prices and
            stock synced live from server
          </p>
        </div>
        <button
          type="button"
          className="btn btn--danger-outline btn--sm"
          onClick={() => setConfirmClearOpen(true)}
          disabled={clearCart.isPending}
        >
          <Trash2 size={14} aria-hidden="true" />
          Clear cart
        </button>
      </header>

      {hasStockIssues && (
        <div className="alert alert--warning mb-md" role="alert">
          <AlertTriangle size={18} className="alert__icon" aria-hidden="true" />
          <div>
            <strong>Some items need your attention before checkout.</strong>
            <p className="text-xs alert__detail">
              Product availability has changed. Adjust quantities to available stock or
              remove unavailable items to proceed.
            </p>
          </div>
        </div>
      )}

      <div className="split-layout">
        <div className="cart-list">
          {cart.items.map((item) => {
            const issue = issueMap.get(item.product.id);
            const isOutOfStock = !item.available || item.availableStock <= 0;
            const exceedsStock = Boolean(issue) || item.quantity > item.availableStock;
            const maxAllowed = cartFunctionService.getMaxAllowedQuantity(
              item.availableStock,
            );

            return (
              <article
                key={item.product.id}
                className={`cart-item${exceedsStock || isOutOfStock ? " has-issue" : ""}`}
              >
                <Link to={`/products/${item.product.id}`}>
                  <img
                    src={resolveAssetUrl(item.product.imageUrl)}
                    alt={item.product.title}
                    className="cart-item__img"
                  />
                </Link>

                <div className="cart-item__content">
                  <div className="cart-item__top">
                    <div className="stack-xs">
                      <Link
                        to={`/products/${item.product.id}`}
                        className="cart-item__title"
                      >
                        {item.product.title}
                      </Link>
                      <span className="cart-item__meta">
                        {item.product.brand} · {formatINR(item.product.price)} each
                      </span>
                    </div>
                    <span className="cart-item__price">{formatINR(item.lineTotal)}</span>
                  </div>

                  {isOutOfStock ? (
                    <span className="badge badge--danger self-start">
                      Out of stock — remove to continue
                    </span>
                  ) : exceedsStock ? (
                    <div className="inline-gap">
                      <span className="badge badge--warning">
                        Only {item.availableStock} available (you have {item.quantity})
                      </span>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        disabled={updateQty.isPending}
                        onClick={() =>
                          updateQty.mutate({
                            productId: item.product.id,
                            quantity: item.availableStock,
                          })
                        }
                      >
                        Adjust to {item.availableStock}
                      </button>
                    </div>
                  ) : item.availableStock <= APP_CONSTANTS.LowStockThreshold ? (
                    <span className="badge badge--warning self-start">
                      Low stock: {item.availableStock} left
                    </span>
                  ) : null}

                  <div className="cart-item__controls">
                    <div
                      className="qty-stepper"
                      aria-label={`Quantity for ${item.product.title}`}
                    >
                      <button
                        type="button"
                        className="qty-stepper__btn"
                        aria-label="Decrease quantity"
                        disabled={
                          updateQty.isPending ||
                          item.quantity <= APP_CONSTANTS.MinCartItemQuantity
                        }
                        onClick={() =>
                          updateQty.mutate({
                            productId: item.product.id,
                            quantity: item.quantity - 1,
                          })
                        }
                      >
                        <Minus size={14} />
                      </button>
                      <span className="qty-stepper__value">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-stepper__btn"
                        aria-label="Increase quantity"
                        disabled={
                          updateQty.isPending ||
                          isOutOfStock ||
                          item.quantity >= maxAllowed
                        }
                        onClick={() =>
                          updateQty.mutate({
                            productId: item.product.id,
                            quantity: item.quantity + 1,
                          })
                        }
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn btn--ghost btn--sm btn--text-danger"
                      disabled={removeItem.isPending}
                      onClick={() => removeItem.mutate(item.product.id)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <aside className="split-layout__sticky stack-md">
          <div className="shipping-meter">
            <div className="inline-gap">
              <Truck size={16} aria-hidden="true" />
              {remainingForFreeShipping === 0 ? (
                <span>You unlocked free standard shipping!</span>
              ) : (
                <span>Add {formatINR(remainingForFreeShipping)} more for free shipping</span>
              )}
            </div>
            <div
              className="shipping-meter__track"
              role="progressbar"
              aria-valuenow={Math.round(progressPercent)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="shipping-meter__fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <CouponBox coupon={cart.coupon} discount={cart.totals.discount} />

          <section className="card card--padded stack-md" aria-labelledby="summary-heading">
            <h2 id="summary-heading" className="card-heading--sm">
              Order summary
            </h2>

            <dl className="summary-list">
              <div className="summary-row">
                <dt>Subtotal ({cart.itemCount} items)</dt>
                <dd>{formatINR(cart.totals.subtotal)}</dd>
              </div>
              {cart.totals.discount > 0 && (
                <div className="summary-row summary-row--discount">
                  <dt>Discount{cart.coupon?.code ? ` (${cart.coupon.code})` : ""}</dt>
                  <dd>−{formatINR(cart.totals.discount)}</dd>
                </div>
              )}
              <div className="summary-row">
                <dt>Shipping</dt>
                <dd>
                  {cart.totals.shipping === 0
                    ? "Free"
                    : formatINR(cart.totals.shipping)}
                </dd>
              </div>
              <div className="summary-row summary-row--total">
                <dt>Total</dt>
                <dd>{formatINR(cart.totals.total)}</dd>
              </div>
            </dl>

            {hasStockIssues ? (
              <button type="button" className="btn btn--primary btn--lg btn--block" disabled>
                Resolve stock issues to checkout
              </button>
            ) : (
              <Link to="/checkout" className="btn btn--accent btn--lg btn--block">
                Proceed to checkout
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            )}

            <Link to="/" className="btn btn--ghost btn--sm btn--block">
              Continue shopping
            </Link>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear shopping cart?"
        description="This will remove all items and any applied coupon from your cart."
        confirmLabel="Clear cart"
        danger
        isLoading={clearCart.isPending}
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          clearCart.mutate(undefined, {
            onSuccess: () => setConfirmClearOpen(false),
          });
        }}
      />
    </>
  );
}
// #endregion

// #region Page Component
export default function CartPage() {
  return (
    <div className="container">
      <ProtectedRoute>
        <CartContent />
      </ProtectedRoute>
    </div>
  );
}
// #endregion
