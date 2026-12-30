import { Banknote, CreditCard, type LucideIcon } from "lucide-react";

import { PaymentMethodEnum } from "~/shared/enums";

import { ordersFunctionService } from "./orders.function.service";

const PAYMENT_OPTIONS: Array<{
  method: PaymentMethodEnum;
  hint: string;
  Icon: LucideIcon;
}> = [
  {
    method: PaymentMethodEnum.CASH_ON_DELIVERY,
    hint: "Pay when your order arrives.",
    Icon: Banknote,
  },
  {
    method: PaymentMethodEnum.MOCK_CARD,
    hint: "Instant simulated authorization. No card input needed.",
    Icon: CreditCard,
  },
];

interface PaymentMethodPickerProps {
  value: PaymentMethodEnum;
  onChange: (method: PaymentMethodEnum) => void;
  disabled?: boolean;
}

export function PaymentMethodPicker({
  value,
  onChange,
  disabled = false,
}: PaymentMethodPickerProps) {
  return (
    <div className="option-grid option-grid--2">
      {PAYMENT_OPTIONS.map(({ method, hint, Icon }) => (
        <button
          key={method}
          type="button"
          className={`option-card${method === value ? " is-selected" : ""}`}
          onClick={() => onChange(method)}
          disabled={disabled}
          aria-pressed={method === value}
        >
          <Icon size={22} className="icon-brand" aria-hidden="true" />
          <div className="stack-xs">
            <strong>{ordersFunctionService.getPaymentMethodLabel(method)}</strong>
            <span className="muted-text text-xs">{hint}</span>
          </div>
        </button>
      ))}
    </div>
  );
}
