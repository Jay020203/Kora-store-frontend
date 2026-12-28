// #region Imports
import * as yup from "yup";

import { VALIDATION_CONSTANTS } from "~/shared/constants/app.constants";
import {
  emailValidation,
  nameValidation,
  optionalPhoneValidation,
  postalCodeValidation,
  requiredPhoneValidation,
} from "~/shared/schemas/common.schema";

import type { AddressFormValues, ProfileFormValues } from "./account.types";
// #endregion

// #region Account Form Schemas
export const profileSchema: yup.ObjectSchema<ProfileFormValues> = yup.object({
  name: nameValidation.required("Full name is required."),
  email: emailValidation,
  phone: optionalPhoneValidation,
});

export const addressSchema: yup.ObjectSchema<AddressFormValues> = yup.object({
  label: yup
    .string()
    .trim()
    .required("Label is required (e.g. Home, Office).")
    .max(
      VALIDATION_CONSTANTS.LabelMaxLength,
      `Label must be ${VALIDATION_CONSTANTS.LabelMaxLength} characters or fewer.`,
    ),
  recipient: nameValidation.required("Recipient name is required."),
  phone: requiredPhoneValidation,
  line1: yup
    .string()
    .trim()
    .required("Street address is required.")
    .min(
      VALIDATION_CONSTANTS.AddressLineMinLength,
      "Address line 1 is too short.",
    )
    .max(
      VALIDATION_CONSTANTS.AddressLineMaxLength,
      `Address line 1 must be ${VALIDATION_CONSTANTS.AddressLineMaxLength} characters or fewer.`,
    ),
  line2: yup
    .string()
    .trim()
    .default("")
    .max(
      VALIDATION_CONSTANTS.AddressLineMaxLength,
      `Address line 2 must be ${VALIDATION_CONSTANTS.AddressLineMaxLength} characters or fewer.`,
    ),
  city: yup
    .string()
    .trim()
    .required("City is required.")
    .max(VALIDATION_CONSTANTS.RegionMaxLength, "City name is too long."),
  state: yup
    .string()
    .trim()
    .required("State is required.")
    .max(VALIDATION_CONSTANTS.RegionMaxLength, "State name is too long."),
  postalCode: postalCodeValidation,
  country: yup
    .string()
    .trim()
    .required("Country is required.")
    .max(VALIDATION_CONSTANTS.RegionMaxLength, "Country name is too long."),
});
// #endregion
