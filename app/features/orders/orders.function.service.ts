// #region Imports
import { OrderStatusEnum, PaymentMethodEnum } from "~/shared/enums";
// #endregion

// #region Orders Function Service
export const ordersFunctionService = {
  getPaymentMethodLabel(method: PaymentMethodEnum): string {
    return method === PaymentMethodEnum.CASH_ON_DELIVERY
      ? "Cash on Delivery"
      : "Mock Card (Simulated)";
  },

  canCancelOrder(status: OrderStatusEnum): boolean {
    return status === OrderStatusEnum.CONFIRMED;
  },

  getStatusLabel(status: OrderStatusEnum): string {
    return status === OrderStatusEnum.CANCELLED ? "Cancelled" : "Confirmed";
  },
};
// #endregion
