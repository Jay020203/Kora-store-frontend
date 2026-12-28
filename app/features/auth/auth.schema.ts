// #region Imports
import * as yup from "yup";

import { VALIDATION_CONSTANTS } from "~/shared/constants/app.constants";
import {
  emailValidation,
  nameValidation,
  optionalPhoneValidation,
} from "~/shared/schemas/common.schema";

import type { LoginFormValues, RegisterFormValues } from "./auth.types";
// #endregion

// #region Auth Form Schemas
export const loginSchema: yup.ObjectSchema<LoginFormValues> = yup.object({
  email: emailValidation,
  password: yup.string().required("Password is required."),
});

export const registerSchema: yup.ObjectSchema<RegisterFormValues> = yup.object({
  name: nameValidation.required("Full name is required."),
  email: emailValidation,
  phone: optionalPhoneValidation,
  password: yup
    .string()
    .required("Password is required.")
    .min(
      VALIDATION_CONSTANTS.PasswordMinLength,
      `Password must be at least ${VALIDATION_CONSTANTS.PasswordMinLength} characters long.`,
    )
    .max(
      VALIDATION_CONSTANTS.PasswordMaxLength,
      `Password must be ${VALIDATION_CONSTANTS.PasswordMaxLength} characters or fewer.`,
    ),
});
// #endregion
