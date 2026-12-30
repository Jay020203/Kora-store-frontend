// #region Imports
import { useCallback, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigate } from "react-router";

import { getErrorMessage } from "~/shared/api";
import { APP_CONSTANTS } from "~/shared/constants/app.constants";

import { authFunctionService } from "./auth.function.service";
import { loginSchema } from "./auth.schema";
import { useAuth } from "./AuthContext";
import type { LoginFormValues } from "./auth.types";
// #endregion

// #region Types
export interface LoginFormProps {
  redirectTo: string;
}
// #endregion

// #region Hook
export function useLoginForm({ redirectTo }: LoginFormProps) {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  const watchedEmail = useWatch({ control, name: "email", defaultValue: "" });
  const isDemoEmail = authFunctionService.isDemoEmail(watchedEmail);

  const onSubmit = useCallback(
    async (values: LoginFormValues) => {
      setServerError(null);
      try {
        await login({
          email: values.email.trim(),
          password: values.password,
        });
        navigate(redirectTo, { replace: true });
      } catch (error) {
        setServerError(getErrorMessage(error, "Unable to sign in."));
      }
    },
    [login, navigate, redirectTo],
  );

  const fillDemo = useCallback(() => {
    setServerError(null);
    reset(
      {
        email: APP_CONSTANTS.DemoAccountEmail,
        password: APP_CONSTANTS.DemoAccountPassword,
      },
      { keepErrors: false },
    );
  }, [reset]);

  return {
    control,
    isSubmitting,
    isDemoEmail,
    serverError,
    fillDemo,
    handleSubmit: handleSubmit(onSubmit),
  };
}
// #endregion
