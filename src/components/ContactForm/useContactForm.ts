import React, { useRef, useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { FormErrors, FormFields, validate } from './validate';

const initialFields: FormFields = {
  name: '',
  email: '',
  phone: '',
  message: '',
};

export interface UseContactFormReturn {
  fields: FormFields;
  errors: FormErrors;
  isSubmitting: boolean;
  submitStatus: 'idle' | 'success' | 'error';
  recaptchaToken: string | null;
  handleChange: (
    field: keyof FormFields
  ) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleRecaptchaChange: (token: string | null) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  recaptchaRef: React.RefObject<ReCAPTCHA>;
}

export function useContactForm(accessKey: string): UseContactFormReturn {
  const [fields, setFields] = useState<FormFields>(initialFields);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);

  const recaptchaRef = useRef<ReCAPTCHA>(null);

  // Requirement 1.1–1.5: update the named field in state
  const handleChange =
    (field: keyof FormFields) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFields((prev) => ({ ...prev, [field]: e.target.value }));
    };

  // Requirement 3.1: store the reCAPTCHA token
  const handleRecaptchaChange = (token: string | null) => {
    setRecaptchaToken(token);
  };

  // Requirements 3.2, 3.3, 4.1, 4.2, 4.3, 5.1, 5.2, 5.3, 6.1, 6.2, 6.3
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Run validation; abort if there are errors
    const validationErrors = validate(fields, recaptchaToken);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          name: fields.name,
          email: fields.email,
          phone: fields.phone,
          message: fields.message,
        }),
      });

      const data = await response.json();

      if (data.success === true) {
        // Requirements 5.1, 5.2, 5.3
        setSubmitStatus('success');
        setIsSubmitting(false);
        setFields(initialFields);
        setRecaptchaToken(null);
        recaptchaRef.current?.reset();
      } else {
        // Requirement 6.1: API returned success: false
        setSubmitStatus('error');
        setIsSubmitting(false);
      }
    } catch {
      // Requirements 6.2, 6.3: network error
      setSubmitStatus('error');
      setIsSubmitting(false);
    }
  };

  return {
    fields,
    errors,
    isSubmitting,
    submitStatus,
    recaptchaToken,
    handleChange,
    handleRecaptchaChange,
    handleSubmit,
    recaptchaRef,
  };
}
