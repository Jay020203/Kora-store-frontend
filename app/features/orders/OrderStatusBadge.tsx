// #region Imports
import { OrderStatusEnum } from "~/shared/enums";

import { ordersFunctionService } from "./orders.function.service";
import type { OrderStatus } from "./orders.types";
// #endregion

// #region Component
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const isCancelled = status === OrderStatusEnum.CANCELLED;
  return (
    <span className={`badge ${isCancelled ? "badge--danger" : "badge--success"}`}>
      {ordersFunctionService.getStatusLabel(status)}
    </span>
  );
}
// #endregion
