// #region Imports
import { useCallback, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import { getErrorMessage } from "~/shared/api";

import { couponSchema } from "./cart.schema";
import { useApplyCoupon, useRemoveCoupon } from "./cart.tanstack.query.hook";
import type { AppliedCoupon, CouponFormValues } from "./cart.types";
// #endregion

// #region Types
export interface CouponBoxProps {
  coupon: AppliedCoupon | null;
  discount: number;
}
// #endregion

// #region Hook
export function useCouponForm() {
  const applyCoupon = useApplyCoupon();
  const removeCoupon = useRemoveCoupon();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CouponFormValues>({
    resolver: yupResolver(couponSchema),
    defaultValues: { code: "" },
    mode: "onSubmit",
  });

  const watchedCode = useWatch({ control, name: "code", defaultValue: "" });

  const onSubmit = useCallback(
    async (values: CouponFormValues) => {
      setServerError(null);
      try {
        await applyCoupon.mutateAsync(values.code.trim().toUpperCase());
        reset({ code: "" });
      } catch (error) {
        setServerError(getErrorMessage(error, "Coupon could not be applied."));
      }
    },
    [applyCoupon, reset],
  );

  const handleSelectChip = useCallback(
    (code: string) => {
      setServerError(null);
      setValue("code", code, { shouldValidate: true });
    },
    [setValue],
  );

  const handleRemove = useCallback(() => {
    setServerError(null);
    removeCoupon.mutate();
  }, [removeCoupon]);

  const clearServerError = useCallback(() => {
    if (serverError) setServerError(null);
  }, [serverError]);

  return {
    control,
    watchedCode,
    isApplying: applyCoupon.isPending,
    isRemoving: removeCoupon.isPending,
    displayError: serverError || errors.code?.message,
    handleSelectChip,
    handleRemove,
    clearServerError,
    handleSubmit: handleSubmit(onSubmit),
  };
}
// #endregion
