import * as yup from "yup";
import type { AddressFormValues, ProfileFormValues } from "./types";

const PHONE_REGEX = /^[0-9+\-\s]{7,15}$/;
const POSTAL_REGEX = /^[0-9]{4,10}$/;

export const profileSchema: yup.ObjectSchema<ProfileFormValues> = yup.object({
  name: yup
    .string()
    .trim()
    .required("Full name is required.")
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
  email: yup
    .string()
    .trim()
    .required("Email address is required.")
    .email("Please enter a valid email address."),
  phone: yup
    .string()
    .trim()
    .default("")
    .test("valid-phone", "Enter a valid phone number.", (value) => {
      if (!value) return true;
      return PHONE_REGEX.test(value);
    }),
});

export const addressSchema: yup.ObjectSchema<AddressFormValues> = yup.object({
  label: yup
    .string()
    .trim()
    .required("Label is required (e.g. Home, Office).")
    .max(40, "Label must be 40 characters or fewer."),
  recipient: yup
    .string()
    .trim()
    .required("Recipient name is required.")
    .min(2, "Recipient name must be at least 2 characters.")
    .max(80, "Recipient name must be 80 characters or fewer."),
  phone: yup
    .string()
    .trim()
    .required("Phone number is required.")
    .matches(PHONE_REGEX, "Enter a valid phone number."),
  line1: yup
    .string()
    .trim()
    .required("Street address is required.")
    .min(3, "Address line 1 is too short.")
    .max(160, "Address line 1 is too long."),
  line2: yup.string().trim().default("").max(160, "Address line 2 is too long."),
  city: yup
    .string()
    .trim()
    .required("City is required.")
    .max(80, "City name is too long."),
  state: yup
    .string()
    .trim()
    .required("State is required.")
    .max(80, "State name is too long."),
  postalCode: yup
    .string()
    .trim()
    .required("Postal code is required.")
    .matches(POSTAL_REGEX, "Enter a valid postal code (4–10 digits)."),
  country: yup
    .string()
    .trim()
    .required("Country is required.")
    .max(80, "Country name is too long."),
});
