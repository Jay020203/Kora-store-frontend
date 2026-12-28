// #region Imports
import { useState } from "react";
import { Link } from "react-router";
import { ChevronRight, Package } from "lucide-react";

import { APP_CONSTANTS } from "~/shared/constants/app.constants";
import { OrderStatusEnum } from "~/shared/enums";
import { ProtectedRoute } from "~/shared/components/ProtectedRoute";
import {
  EmptyState,
  ErrorState,
  PageLoader,
} from "~/shared/components/StateViews";
import { resolveAssetUrl } from "~/shared/config/env";
import { formatDateTime, formatINR } from "~/shared/utils/format";
import { Pagination } from "~/features/catalog/Pagination";
import { ordersFunctionService, useOrders } from "~/features/orders";
import { OrderStatusBadge } from "~/features/orders/OrderStatusBadge";

import type { Route } from "./+types/orders";
// #endregion

// #region Route Meta
export function meta({}: Route.MetaArgs) {
  return [{ title: "Order History — Kora Store" }];
}
// #endregion

// #region Constants
const STATUS_FILTER_OPTIONS: Array<{
  value: "" | OrderStatusEnum;
  label: string;
}> = [
  { value: "", label: "All" },
  { value: OrderStatusEnum.CONFIRMED, label: "Confirmed" },
  { value: OrderStatusEnum.CANCELLED, label: "Cancelled" },
];
const MAX_THUMB_PREVIEW = 5;
// #endregion

// #region Content Component
function OrdersContent() {
  const [statusFilter, setStatusFilter] = useState<"" | OrderStatusEnum>("");
  const [page, setPage] = useState<number>(APP_CONSTANTS.DefaultFirstPage);

  const ordersQuery = useOrders({
    page,
    limit: APP_CONSTANTS.DefaultOrdersPageSize,
    status: statusFilter || undefined,
  });

  if (ordersQuery.isLoading) return <PageLoader label="Loading your orders..." />;
  if (ordersQuery.isError) {
    return (
      <ErrorState
        title="Could not load orders"
        error={ordersQuery.error}
        onRetry={() => void ordersQuery.refetch()}
      />
    );
  }

  const orders = ordersQuery.data?.data ?? [];
  const pagination = ordersQuery.data?.pagination;

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-header__title">Order history</h1>
          <p className="page-header__subtitle">
            Track your past orders, inspect receipts, or cancel eligible orders.
          </p>
        </div>

        <div className="inline-gap">
          {STATUS_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value || "all"}
              type="button"
              className={`category-pill${statusFilter === opt.value ? " is-active" : ""}`}
              onClick={() => {
                setStatusFilter(opt.value);
                setPage(APP_CONSTANTS.DefaultFirstPage);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </header>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package size={28} />}
          title={statusFilter ? `No ${statusFilter} orders` : "No orders yet"}
          description={
            statusFilter
              ? "Try switching the filter to view all orders."
              : "When you complete a purchase, your orders will appear here."
          }
          action={
            statusFilter ? (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setStatusFilter("")}
              >
                Show all orders
              </button>
            ) : (
              <Link to="/" className="btn btn--primary">
                Start shopping
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="order-list">
            {orders.map((order) => (
              <article key={order.id} className="card order-card">
                <div className="order-card__head">
                  <div className="inline-gap">
                    <strong className="order-card__id">Order #{order.id}</strong>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <div className="inline-gap">
                    <span className="muted-text text-xs">
                      {formatDateTime(order.createdAt)}
                    </span>
                    <strong className="order-card__total">
                      {formatINR(order.totals.total)}
                    </strong>
                  </div>
                </div>

                <div className="row-between">
                  <div className="order-card__items-preview">
                    {order.items.slice(0, MAX_THUMB_PREVIEW).map((item) => (
                      <img
                        key={item.productId}
                        src={resolveAssetUrl(item.imageUrl)}
                        alt={item.title}
                        title={`${item.title} × ${item.quantity}`}
                        className="order-thumb"
                      />
                    ))}
                    {order.items.length > MAX_THUMB_PREVIEW && (
                      <span className="order-thumb order-thumb--more">
                        +{order.items.length - MAX_THUMB_PREVIEW}
                      </span>
                    )}
                  </div>

                  <Link to={`/orders/${order.id}`} className="btn btn--secondary btn--sm">
                    View details
                    <ChevronRight size={15} aria-hidden="true" />
                  </Link>
                </div>

                <div className="muted-text text-xs">
                  Deliver to {order.address.recipient}, {order.address.city} ·{" "}
                  {ordersFunctionService.getPaymentMethodLabel(order.paymentMethod)}
                </div>
              </article>
            ))}
          </div>

          {pagination && (
            <Pagination
              pagination={pagination}
              onPageChange={(next) => {
                setPage(next);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          )}
        </>
      )}
    </>
  );
}
// #endregion

// #region Page Component
export default function OrdersPage() {
  return (
    <div className="container">
      <ProtectedRoute>
        <OrdersContent />
      </ProtectedRoute>
    </div>
  );
}
// #endregion
