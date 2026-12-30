import { Minus, Plus } from "lucide-react";

import { APP_CONSTANTS } from "~/shared/constants/app.constants";

interface QuantityStepperProps {
  label: string;
  value: number;
  max: number;
  onChange: (quantity: number) => void;
  disabled?: boolean;
}

export function QuantityStepper({
  label,
  value,
  max,
  onChange,
  disabled = false,
}: QuantityStepperProps) {
  return (
    <div className="qty-stepper" role="group" aria-label={label}>
      <button
        type="button"
        className="qty-stepper__btn"
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= APP_CONSTANTS.MinCartItemQuantity}
        aria-label="Decrease quantity"
      >
        <Minus size={15} aria-hidden="true" />
      </button>
      <span className="qty-stepper__value">{value}</span>
      <button
        type="button"
        className="qty-stepper__btn"
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
