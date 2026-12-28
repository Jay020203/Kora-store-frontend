// #region Imports
import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import { useAuth } from "~/features/auth";
import { getErrorMessage } from "~/shared/api";

import { profileSchema } from "./account.schema";
import { useUpdateProfile } from "./account.tanstack.query.hook";
import type { ProfileFormValues } from "./account.types";
// #endregion

// #region Hook
export function useProfileForm() {
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const [serverError, setServerError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
    },
    mode: "onTouched",
  });

  useEffect(() => {
    if (!user) return;
    reset({
      name: user.name,
      email: user.email,
      phone: user.phone ?? "",
    });
  }, [user, reset]);

  const watchedName = useWatch({
    control,
    name: "name",
    defaultValue: user?.name ?? "",
  });

  const onSubmit = useCallback(
    async (values: ProfileFormValues) => {
      setServerError(null);
      setSavedNotice(false);
      try {
        await updateProfile.mutateAsync({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
        });
        setSavedNotice(true);
      } catch (error) {
        setServerError(getErrorMessage(error, "Could not update profile."));
      }
    },
    [updateProfile],
  );

  const handleDiscard = useCallback(() => {
    setServerError(null);
    setSavedNotice(false);
    if (user) {
      reset({
        name: user.name,
        email: user.email,
        phone: user.phone ?? "",
      });
    }
  }, [user, reset]);

  return {
    control,
    watchedName,
    isDirty,
    savedNotice,
    serverError,
    busy: isSubmitting || updateProfile.isPending,
    handleDiscard,
    handleSubmit: handleSubmit(onSubmit),
  };
}
// #endregion
