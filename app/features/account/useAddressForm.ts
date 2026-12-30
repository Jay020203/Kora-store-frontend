// #region Imports
import { useCallback, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import { getErrorMessage } from "~/shared/api";

import {
  accountFunctionService,
  DEFAULT_ADDRESS_FORM_VALUES,
} from "./account.function.service";
import { addressSchema } from "./account.schema";
import type { Address, AddressFormValues, AddressInput } from "./account.types";
// #endregion

// #region Types
export interface AddressFormProps {
  initial?: Address | null;
  defaultRecipient?: string;
  defaultPhone?: string;
  isSaving: boolean;
  onSubmit: (input: AddressInput) => Promise<void>;
  onClose: () => void;
}

export interface AddressFormModalProps extends AddressFormProps {
  open: boolean;
}
// #endregion

// #region Helpers
function getInitialValues({
  initial,
  defaultRecipient = "",
  defaultPhone = "",
}: AddressFormProps): AddressFormValues {
  if (!initial) {
    return {
      ...DEFAULT_ADDRESS_FORM_VALUES,
      recipient: defaultRecipient,
      phone: defaultPhone,
    };
  }
  return {
    label: initial.label,
    recipient: initial.recipient,
    phone: initial.phone,
    line1: initial.line1,
    line2: initial.line2 ?? "",
    city: initial.city,
    state: initial.state,
    postalCode: initial.postalCode,
    country: initial.country,
  };
}
// #endregion

// #region Hook
export function useAddressForm(props: AddressFormProps) {
  const { isSaving, onSubmit, onClose } = props;
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: yupResolver(addressSchema),
    defaultValues: getInitialValues(props),
    mode: "onTouched",
  });

  const watchedLabel = useWatch({ control, name: "label" });

  const handleFormSubmit = useCallback(
    async (values: AddressFormValues) => {
      setSubmitError(null);
      try {
        await onSubmit(accountFunctionService.normalizeAddressInput(values));
        onClose();
      } catch (error) {
        setSubmitError(getErrorMessage(error, "Could not save address."));
      }
    },
    [onSubmit, onClose],
  );

  return {
    control,
    watchedLabel,
    submitError,
    busy: isSaving || isSubmitting,
    handleSubmit: handleSubmit(handleFormSubmit),
  };
}
// #endregion
