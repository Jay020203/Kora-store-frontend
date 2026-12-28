// #region Imports
import { memo } from "react";
import { X } from "lucide-react";

import { FormInput } from "~/shared/components/FormInput";

import {
  useAddressForm,
  type AddressFormModalProps,
} from "./useAddressForm";
// #endregion

// #region Component
export const AddressFormModal = memo(function AddressFormModal(
  props: AddressFormModalProps,
) {
  const { open, initial, onClose } = props;
  const { control, watchedLabel, submitError, busy, handleSubmit } =
    useAddressForm(props);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="addr-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className="modal">
        <div className="modal__header">
          <div className="inline-gap">
            <h2 id="addr-modal-title" className="modal-title">
              {initial ? "Edit delivery address" : "Add delivery address"}
            </h2>
            {watchedLabel.trim() && (
              <span className="badge badge--brand">{watchedLabel.trim()}</span>
            )}
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onClose}
            disabled={busy}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {submitError && (
          <div className="alert alert--error" role="alert">
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack-md" noValidate>
          <div className="form-grid form-grid--2">
            <FormInput
              id="addr-label"
              name="label"
              control={control}
              label="Label *"
              placeholder="Home, Office..."
            />
            <FormInput
              id="addr-recipient"
              name="recipient"
              control={control}
              label="Recipient *"
              placeholder="Full name"
            />
          </div>

          <FormInput
            id="addr-phone"
            name="phone"
            control={control}
            label="Phone *"
            type="tel"
            placeholder="9999999999"
          />

          <FormInput
            id="addr-line1"
            name="line1"
            control={control}
            label="Address line 1 *"
            placeholder="House no., street name"
          />

          <FormInput
            id="addr-line2"
            name="line2"
            control={control}
            label="Address line 2 (optional)"
            placeholder="Apartment, landmark"
          />

          <div className="form-grid form-grid--2">
            <FormInput id="addr-city" name="city" control={control} label="City *" />
            <FormInput id="addr-state" name="state" control={control} label="State *" />
          </div>

          <div className="form-grid form-grid--2">
            <FormInput
              id="addr-postal"
              name="postalCode"
              control={control}
              label="Postal code *"
              placeholder="380001"
            />
            <FormInput
              id="addr-country"
              name="country"
              control={control}
              label="Country *"
            />
          </div>

          <div className="modal__footer">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={busy}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={busy}>
              {busy && <span className="spinner" aria-hidden="true" />}
              {initial ? "Save changes" : "Add address"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});
// #endregion
