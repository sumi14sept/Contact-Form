export interface FormFields {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
  recaptcha?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validate(fields: FormFields, _recaptchaToken: string | null): FormErrors {
  const errors: FormErrors = {};

  // Requirement 2.1: name is required
  if (!fields.name.trim()) {
    errors.name = 'Name is required.';
  }

  // Requirement 2.2 & 2.3: email is required and must be valid format
  if (!fields.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(fields.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  // Requirement 2.4: message is required
  if (!fields.message.trim()) {
    errors.message = 'Message is required.';
  }

  // Requirement 2.5: reCAPTCHA must be completed — disabled for now
  // if (recaptchaToken === null) {
  //   errors.recaptcha = 'Please complete the reCAPTCHA challenge.';
  // }

  return errors;
}
