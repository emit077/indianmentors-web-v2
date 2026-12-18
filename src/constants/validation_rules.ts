/**
 * Reusable validation rules for forms
 * These are plain functions that can be used with Vuetify's :rules prop
 */

/**
 * Mobile number validation rules
 * Validates 10-digit mobile numbers
 */
export const mobileRules = [
  (v: string) => !!v || 'Mobile number is required',
  (v: string) => {
    const cleaned = v.replace(/\D/g, '');
    return cleaned.length === 10 || 'Please enter a valid 10-digit mobile number';
  }
];

/**
 * Email validation rules
 */
export const emailRules = [
  (v: string) => !!v || 'E-mail is required',
  (v: string) => /.+@.+\..+/.test(v) || 'E-mail must be valid'
];

/**
 * Password validation rules
 * @param minLength - Minimum password length (default: 6)
 */
export const passwordRules = (minLength: number = 6) => [
  (v: string) => !!v || 'Password is required',
  (v: string) => (v && v.length >= minLength) || `Password must be at least ${minLength} characters`
];

/** Empty string, empty list, and blank number fail. Zero and false are filled. */
export function isFilled(value: unknown) {
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'boolean') return true;
  if (value == null) return false;
  return String(value).trim().length > 0;
}

/**
 * Required field validation
 */
export const requiredRule = (fieldName: string = 'This field') => [
  (value: unknown) => isFilled(value) || `${fieldName} is required`
];

/** Puts the required check ahead of any other rules for this field. */
export function rulesWithRequired(
  required: boolean | undefined,
  label: string | undefined,
  rules: Array<(value: unknown) => boolean | string> = []
) {
  return required ? [...requiredRule(label || 'This field'), ...rules] : rules;
}

/**
 * Phone number validation (with country code)
 */
export const phoneRules = [
  (v: string) => !!v || 'Phone number is required',
  (v: string) => {
    const cleaned = v.replace(/\D/g, '');
    return cleaned.length >= 10 || 'Please enter a valid phone number';
  }
];

/**
 * OTP validation rules
 * @param length - OTP length (default: 4)
 */
export const otpRules = (length: number = 4) => [
  (v: string) => !!v || 'OTP is required',
  (v: string) => {
    const cleaned = v.replace(/\D/g, '');
    return cleaned.length === length || `Please enter a valid ${length}-digit OTP`;
  }
];

/**
 * Name validation rules
 */
export const nameRules = [
  (v: string) => !!v || 'Name is required',
  (v: string) => (v && v.length >= 2) || 'Name must be at least 2 characters',
  (v: string) => (v && v.length <= 50) || 'Name must be less than 50 characters'
];

/**
 * All rules object for easy import
 */
const RULES = {
  mobileRules,
  emailRules,
  passwordRules,
  requiredRule,
  phoneRules,
  otpRules,
  nameRules
} as const;

export default RULES;
