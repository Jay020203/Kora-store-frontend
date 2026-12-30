// #region Imports
import type { Address, AddressFormValues, AddressInput } from "./account.types";
// #endregion

// #region Account Constants
export const DEFAULT_ADDRESS_FORM_VALUES: AddressFormValues = {
  label: "Home",
  recipient: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};
// #endregion

// #region Account Function Service
export const accountFunctionService = {
  formatStreet({ line1, line2 }: Pick<Address, "line1" | "line2">): string {
    return line2 ? `${line1}, ${line2}` : line1;
  },

  normalizeAddressInput(values: AddressFormValues): AddressInput {
    return {
      label: values.label.trim(),
      recipient: values.recipient.trim(),
      phone: values.phone.trim(),
      line1: values.line1.trim(),
      line2: values.line2.trim(),
      city: values.city.trim(),
      state: values.state.trim(),
      postalCode: values.postalCode.trim(),
      country: values.country.trim(),
    };
  },
};
// #endregion
