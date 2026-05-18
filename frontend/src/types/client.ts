export interface ClientSignupFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

export interface ClientSignupData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  terms: boolean;
}

export interface ClientUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}