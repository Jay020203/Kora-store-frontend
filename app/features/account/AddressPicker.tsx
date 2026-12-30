import { accountFunctionService } from "./account.function.service";
import type { Address } from "./account.types";

interface AddressPickerProps {
  addresses: Address[];
  selectedId: number | null;
  onSelect: (addressId: number) => void;
  disabled?: boolean;
}

export function AddressPicker({
  addresses,
  selectedId,
  onSelect,
  disabled = false,
}: AddressPickerProps) {
  if (addresses.length === 0) {
    return (
      <div className="alert alert--info">
        <span>
          You don&apos;t have a saved delivery address yet. Add one to continue.
        </span>
      </div>
    );
  }

  return (
    <div className="option-grid option-grid--2">
      {addresses.map((address) => {
        const isSelected = address.id === selectedId;
        return (
          <button
            key={address.id}
            type="button"
            className={`option-card${isSelected ? " is-selected" : ""}`}
            onClick={() => onSelect(address.id)}
            disabled={disabled}
            aria-pressed={isSelected}
          >
            <div className="stack-xs">
              <div className="inline-gap">
                <span className="badge badge--brand">{address.label}</span>
                <strong>{address.recipient}</strong>
              </div>
              <span className="muted-text text-xs">
                {accountFunctionService.formatStreet(address)}
              </span>
              <span className="muted-text text-xs">
                {address.city}, {address.state} {address.postalCode},{" "}
                {address.country}
              </span>
              <span className="muted-text text-xs">Phone: {address.phone}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
