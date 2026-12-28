// #region Imports
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigate } from "react-router";

import { authFunctionService } from "./auth.function.service";
import { registerSchema } from "./auth.schema";
import { useAuth } from "./AuthContext";
import type { RegisterFormValues } from "./auth.types";
// #endregion

// #region Types
export interface RegisterFormProps {
  redirectTo: string;
}
// #endregion

// #region Hook
export function useRegisterForm({ redirectTo }: RegisterFormProps) {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: yupResolver(registerSchema),
    defaultValues: { name: "", email: "", phone: "", password: "" },
    mode: "onTouched",
  });

  const onSubmit = useCallback(
    async (values: RegisterFormValues) => {
      setServerError(null);
      try {
        await register({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim() || undefined,
          password: values.password,
        });
        navigate(redirectTo, { replace: true });
      } catch (error) {
        setServerError(
          authFunctionService.getAuthErrorMessage(
            error,
            "Could not create account.",
          ),
        );
      }
    },
    [register, navigate, redirectTo],
  );

  return {
    control,
    isSubmitting,
    serverError,
    handleSubmit: handleSubmit(onSubmit),
  };
}
// #endregion
