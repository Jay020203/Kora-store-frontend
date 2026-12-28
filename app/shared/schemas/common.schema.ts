// #region Imports
import * as yup from "yup";

import { VALIDATION_CONSTANTS } from "~/shared/constants/app.constants";
// #endregion

// #region Common Validation Schemas
export const nameValidation = yup
  .string()
  .trim()
  .min(
    VALIDATION_CONSTANTS.NameMinLength,
    `Name must be at least ${VALIDATION_CONSTANTS.NameMinLength} characters.`,
  )
  .max(
    VALIDATION_CONSTANTS.NameMaxLength,
    `Name must be ${VALIDATION_CONSTANTS.NameMaxLength} characters or fewer.`,
  );

export const emailValidation = yup
  .string()
  .trim()
  .required("Email address is required.")
  .email("Please enter a valid email address.");

export const optionalPhoneValidation = yup
  .string()
  .trim()
  .default("")
  .test("valid-phone", "Please enter a valid phone number.", (value) => {
    if (!value) return true;
    return VALIDATION_CONSTANTS.PhoneRegex.test(value);
  });

export const requiredPhoneValidation = yup
  .string()
  .trim()
  .required("Phone number is required.")
  .matches(VALIDATION_CONSTANTS.PhoneRegex, "Enter a valid phone number.");

export const postalCodeValidation = yup
  .string()
  .trim()
  .required("Postal code is required.")
  .matches(
    VALIDATION_CONSTANTS.PostalCodeRegex,
    "Enter a valid postal code (4–10 digits).",
  );
// #endregion
