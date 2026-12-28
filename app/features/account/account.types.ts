// #region Account Entity Types
export interface Address {
  id: number;
  label: string;
  recipient: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}
// #endregion

// #region Account DTO Types
export interface AddressInput {
  label: string;
  recipient: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface ProfilePatch {
  name?: string;
  email?: string;
  phone?: string;
}
// #endregion

// #region Account Form Value Types
export interface ProfileFormValues {
  name: string;
  email: string;
  phone: string;
}

export interface AddressFormValues {
  label: string;
  recipient: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}
// #endregion
