import * as yup from "yup";
import type { LoginFormValues, RegisterFormValues } from "./types";

const PHONE_REGEX = /^[0-9+\-\s]{7,15}$/;

export const loginSchema: yup.ObjectSchema<LoginFormValues> = yup.object({
  email: yup
    .string()
    .trim()
    .required("Email address is required.")
    .email("Please enter a valid email address."),
  password: yup.string().required("Password is required."),
});

export const registerSchema: yup.ObjectSchema<RegisterFormValues> = yup.object({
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
    .test("valid-phone", "Please enter a valid phone number.", (value) => {
      if (!value) return true;
      return PHONE_REGEX.test(value);
    }),
  password: yup
    .string()
    .required("Password is required.")
    .min(8, "Password must be at least 8 characters long.")
    .max(128, "Password is too long."),
});
