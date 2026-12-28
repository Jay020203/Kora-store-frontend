// #region Imports
import { useCallback, useEffect, useState } from "react";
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
export interface AddressFormModalProps {
  open: boolean;
  initial?: Address | null;
  defaultRecipient?: string;
  defaultPhone?: string;
  isSaving: boolean;
  onSubmit: (input: AddressInput) => Promise<void>;
  onClose: () => void;
}
// #endregion

// #region Hook
export function useAddressForm({
  open,
  initial,
  defaultRecipient = "",
  defaultPhone = "",
  isSaving,
  onSubmit,
  onClose,
}: AddressFormModalProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: yupResolver(addressSchema),
    defaultValues: DEFAULT_ADDRESS_FORM_VALUES,
    mode: "onTouched",
  });

  const watchedLabel = useWatch({ control, name: "label", defaultValue: "" });

  useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    if (initial) {
      reset({
        label: initial.label,
        recipient: initial.recipient,
        phone: initial.phone,
        line1: initial.line1,
        line2: initial.line2 ?? "",
        city: initial.city,
        state: initial.state,
        postalCode: initial.postalCode,
        country: initial.country,
      });
    } else {
      reset({
        ...DEFAULT_ADDRESS_FORM_VALUES,
        recipient: defaultRecipient,
        phone: defaultPhone,
      });
    }
  }, [open, initial, defaultRecipient, defaultPhone, reset]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, isSaving, onClose]);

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
