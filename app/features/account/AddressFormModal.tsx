// #region Imports
import { FormInput } from "~/shared/components/FormInput";
import { Modal } from "~/shared/components/Modal";

import {
  useAddressForm,
  type AddressFormModalProps,
  type AddressFormProps,
} from "./useAddressForm";
// #endregion

// #region Component
export function AddressFormModal({ open, ...formProps }: AddressFormModalProps) {
  // Mounting on open starts every visit with fresh form values.
  return open ? <AddressForm {...formProps} /> : null;
}

function AddressForm(props: AddressFormProps) {
  const { initial, onClose } = props;
  const { control, watchedLabel, submitError, busy, handleSubmit } =
    useAddressForm(props);
  const label = watchedLabel.trim();

  return (
    <Modal
      title={initial ? "Edit delivery address" : "Add delivery address"}
      titleAddon={label && <span className="badge badge--brand">{label}</span>}
      isBusy={busy}
      onClose={onClose}
    >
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
    </Modal>
  );
}
// #endregion
