import React, { useRef, useState } from 'react';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import { FormErrors, FormFields, validate } from './validate';

const initialFields: FormFields = {
  name: '',
  email: '',
  subject: '',
  message: '',
  privacyPolicy: false,
};

export interface UseContactFormReturn {
  fields: FormFields;
  errors: FormErrors;
  isSubmitting: boolean;
  submitStatus: 'idle' | 'success' | 'error';
  hcaptchaToken: string | null;
  hcaptchaRef: React.RefObject<HCaptcha>;
  handleChange: (field: keyof FormFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  handleCheckbox: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleHcaptchaVerify: (token: string) => void;
  handleHcaptchaExpire: () => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
}

export function useContactForm(accessKey: string): UseContactFormReturn {
  const [fields, setFields] = useState<FormFields>(initialFields);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [hcaptchaToken, setHcaptchaToken] = useState<string | null>(null);
  const hcaptchaRef = useRef<HCaptcha>(null);

  const handleChange =
    (field: keyof FormFields) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setFields((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleCheckbox = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFields((prev) => ({ ...prev, privacyPolicy: e.target.checked }));
  };

  const handleHcaptchaVerify = (token: string) => {
    setHcaptchaToken(token);
    // Clear captcha error if it was set
    setErrors((prev) => ({ ...prev, hcaptcha: undefined }));
  };

  const handleHcaptchaExpire = () => {
    setHcaptchaToken(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validate(fields, hcaptchaToken);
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
          // Email subject line
          subject: `[Contact Form] ${fields.subject}`,
          // Include category in body so it appears in the email
          message: `Category: ${fields.subject}\n\n${fields.message}`,
          // hCaptcha token — supported on Web3Forms free plan
          'h-captcha-response': hcaptchaToken,
        }),
      });

      const data = await response.json();

      if (data.success === true) {
        setSubmitStatus('success');
        setFields(initialFields);
        setHcaptchaToken(null);
        hcaptchaRef.current?.resetCaptcha();
      } else {
        setSubmitStatus('error');
      }
    } catch {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    fields,
    errors,
    isSubmitting,
    submitStatus,
    hcaptchaToken,
    hcaptchaRef,
    handleChange,
    handleCheckbox,
    handleHcaptchaVerify,
    handleHcaptchaExpire,
    handleSubmit,
  };
}
