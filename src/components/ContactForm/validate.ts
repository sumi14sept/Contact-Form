export interface FormFields {
  name: string;
  email: string;
  subject: string;
  message: string;
  privacyPolicy: boolean;
}

export interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  privacyPolicy?: string;
  hcaptcha?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SUBJECT_OPTIONS = [
  'Installation Issue',
  'Report a Bug',
  'Product Feedback',
  'Others',
] as const;

export function validate(fields: FormFields, hcaptchaToken: string | null = null): FormErrors {
  const errors: FormErrors = {};

  if (!fields.name.trim())
    errors.name = 'Name is required.';

  if (!fields.email.trim())
    errors.email = 'Email is required.';
  else if (!EMAIL_REGEX.test(fields.email))
    errors.email = 'Please enter a valid email address.';

  if (!fields.subject)
    errors.subject = 'Please select a subject.';

  if (!fields.message.trim())
    errors.message = 'Message is required.';

  if (!fields.privacyPolicy)
    errors.privacyPolicy = 'You must agree to the Privacy Policy.';

  if (!hcaptchaToken)
    errors.hcaptcha = 'Please complete the captcha.';

  return errors;
}
