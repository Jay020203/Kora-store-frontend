// #region Imports
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { ArrowLeft, CheckCircle2, MapPin, XCircle } from "lucide-react";

import { OrderStatusEnum } from "~/shared/enums";
import { ConfirmDialog } from "~/shared/components/ConfirmDialog";
import { ProtectedRoute } from "~/shared/components/ProtectedRoute";
import { ErrorState, PageLoader } from "~/shared/components/StateViews";
import { resolveAssetUrl } from "~/shared/config/env";
import { formatDateTime, formatINR } from "~/shared/utils/format";
import {
  ordersFunctionService,
  useCancelOrder,
  useOrder,
} from "~/features/orders";
import { OrderStatusBadge } from "~/features/orders/OrderStatusBadge";

import type { Route } from "./+types/order-detail";
// #endregion

// #region Route Meta
export function meta({}: Route.MetaArgs) {
  return [{ title: "Order Details — Kora Store" }];
}
// #endregion

// #region Content Component
function OrderDetailContent() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const orderId = Number(id);
  const justPlaced = searchParams.get("placed") === "1";

  const orderQuery = useOrder(orderId);
  const cancelOrder = useCancelOrder();
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (orderQuery.isLoading) return <PageLoader label="Loading order details..." />;
  if (orderQuery.isError || !orderQuery.data) {
    return (
      <ErrorState
        title="Order not found"
        error={orderQuery.error ?? new Error("We could not find this order.")}
        onRetry={() => void orderQuery.refetch()}
      />
    );
  }

  const order = orderQuery.data;
  const canCancel = ordersFunctionService.canCancelOrder(order.status);

  return (
    <>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/orders">Orders</Link>
        <span>/</span>
        <span aria-current="page">Order #{order.id}</span>
      </nav>

      {justPlaced && order.status === OrderStatusEnum.CONFIRMED && (
        <div className="alert alert--success mb-md" role="status">
          <CheckCircle2 size={20} className="alert__icon" aria-hidden="true" />
          <div>
            <strong>Thank you! Your order #{order.id} is confirmed.</strong>
            <div className="text-xs alert__detail">
              Your inventory has been reserved and a receipt snapshot is saved below.
            </div>
          </div>
        </div>
      )}

      <header className="page-header">
        <div className="stack-xs">
          <div className="inline-gap">
            <h1 className="page-header__title">Order #{order.id}</h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="page-header__subtitle">
            Placed on {formatDateTime(order.createdAt)}
            {order.cancelledAt
              ? ` · Cancelled on ${formatDateTime(order.cancelledAt)}`
              : ""}
          </p>
        </div>

        <div className="inline-gap">
          <Link to="/orders" className="btn btn--secondary btn--sm">
            <ArrowLeft size={14} aria-hidden="true" />
            All orders
          </Link>
          {canCancel && (
            <button
              type="button"
              className="btn btn--danger-outline btn--sm"
              onClick={() => setConfirmCancel(true)}
              disabled={cancelOrder.isPending}
            >
              <XCircle size={15} aria-hidden="true" />
              Cancel order
            </button>
          )}
        </div>
      </header>

      <div className="split-layout">
        <div className="stack-md">
          <section className="card card--padded" aria-labelledby="items-heading">
            <h2 id="items-heading" className="card-heading mb-sm">
              Items ({order.items.reduce((sum, item) => sum + item.quantity, 0)})
            </h2>

            {order.items.map((item) => (
              <div key={item.productId} className="order-item-row">
                <Link to={`/products/${item.productId}`}>
                  <img
                    src={resolveAssetUrl(item.imageUrl)}
                    alt={item.title}
                    className="order-thumb order-thumb--lg"
                  />
                </Link>
                <div>
                  <Link
                    to={`/products/${item.productId}`}
                    className="order-item-row__title"
                  >
                    {item.title}
                  </Link>
                  <div className="muted-text text-xs">
                    Qty {item.quantity} × {formatINR(item.unitPrice)}
                  </div>
                </div>
                <strong className="tabular-nums">{formatINR(item.lineTotal)}</strong>
              </div>
            ))}
          </section>

          <section className="card card--padded stack-sm" aria-labelledby="shipping-heading">
            <h2 id="shipping-heading" className="card-heading--sm">
              <span className="inline-gap">
                <MapPin size={17} className="icon-brand" aria-hidden="true" />
                Delivery address snapshot
              </span>
            </h2>
            <div>
              <strong>{order.address.recipient}</strong>{" "}
              <span className="badge badge--neutral">{order.address.label}</span>
            </div>
            <p className="muted-text text-xs">
              {order.address.line1}
              {order.address.line2 ? `, ${order.address.line2}` : ""}
              <br />
              {order.address.city}, {order.address.state} {order.address.postalCode},{" "}
              {order.address.country}
              <br />
              Phone: {order.address.phone}
            </p>
          </section>
        </div>

        <aside className="split-layout__sticky">
          <section className="card card--padded stack-md" aria-labelledby="payment-summary">
            <h2 id="payment-summary" className="card-heading--sm">
              Payment summary
            </h2>

            <dl className="summary-list">
              <div className="summary-row">
                <dt>Payment method</dt>
                <dd className="summary-row__value-strong">
                  {ordersFunctionService.getPaymentMethodLabel(order.paymentMethod)}
                </dd>
              </div>
              <div className="summary-row">
                <dt>Subtotal</dt>
                <dd>{formatINR(order.totals.subtotal)}</dd>
              </div>
              {order.totals.discount > 0 && (
                <div className="summary-row summary-row--discount">
                  <dt>Discount</dt>
                  <dd>−{formatINR(order.totals.discount)}</dd>
                </div>
              )}
              <div className="summary-row">
                <dt>Shipping</dt>
                <dd>
                  {order.totals.shipping === 0
                    ? "Free"
                    : formatINR(order.totals.shipping)}
                </dd>
              </div>
              <div className="summary-row summary-row--total">
                <dt>Total paid</dt>
                <dd>{formatINR(order.totals.total)}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title={`Cancel order #${order.id}?`}
        description="Cancelling this order will immediately mark it cancelled and restore the purchased stock."
        confirmLabel="Yes, cancel order"
        cancelLabel="Keep order"
        danger
        isLoading={cancelOrder.isPending}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() => {
          cancelOrder.mutate(order.id, {
            onSuccess: () => setConfirmCancel(false),
          });
        }}
      />
    </>
  );
}
// #endregion

// #region Page Component
export default function OrderDetailPage() {
  return (
    <div className="container">
      <ProtectedRoute>
        <OrderDetailContent />
      </ProtectedRoute>
    </div>
  );
}
// #endregion
