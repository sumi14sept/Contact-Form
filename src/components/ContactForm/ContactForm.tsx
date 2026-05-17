import ReCAPTCHA from 'react-google-recaptcha';
import { useContactForm } from './useContactForm';
import styles from './ContactForm.module.css';

export interface ContactFormProps {
  /** Web3Forms access key — routes submissions to the recipient email */
  accessKey: string;
  /** Google reCAPTCHA v2 site key */
  recaptchaSiteKey: string;
}

export function ContactForm({ accessKey, recaptchaSiteKey }: ContactFormProps) {
  const {
    fields,
    errors,
    isSubmitting,
    submitStatus,
    handleChange,
    handleRecaptchaChange,
    handleSubmit,
    recaptchaRef,
  } = useContactForm(accessKey);

  return (
    <div className={styles.wrapper}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {/* Requirement 5.1: success banner */}
        {submitStatus === 'success' && (
          <div className={styles.successBanner} role="alert">
            Your message has been sent successfully. We'll be in touch soon!
          </div>
        )}

        {/* Requirements 6.1, 6.2: error banner */}
        {submitStatus === 'error' && (
          <div className={styles.errorBanner} role="alert">
            Something went wrong. Please try again.
          </div>
        )}

        {/* Requirement 1.1: Name field */}
        <div className={styles.fieldGroup}>
          <label htmlFor="cf-name" className={styles.label}>
            Name <span className={styles.required}>*</span>
          </label>
          <input
            id="cf-name"
            type="text"
            className={`${styles.input}${errors.name ? ` ${styles.inputError}` : ''}`}
            value={fields.name}
            onChange={handleChange('name')}
            autoComplete="name"
            aria-describedby={errors.name ? 'cf-name-error' : undefined}
            aria-invalid={!!errors.name}
          />
          {/* Requirement 2.1: inline name error */}
          {errors.name && (
            <span id="cf-name-error" className={styles.fieldError} role="alert">
              {errors.name}
            </span>
          )}
        </div>

        {/* Requirement 1.2: Email field */}
        <div className={styles.fieldGroup}>
          <label htmlFor="cf-email" className={styles.label}>
            Email <span className={styles.required}>*</span>
          </label>
          <input
            id="cf-email"
            type="email"
            className={`${styles.input}${errors.email ? ` ${styles.inputError}` : ''}`}
            value={fields.email}
            onChange={handleChange('email')}
            autoComplete="email"
            aria-describedby={errors.email ? 'cf-email-error' : undefined}
            aria-invalid={!!errors.email}
          />
          {/* Requirements 2.2, 2.3: inline email error */}
          {errors.email && (
            <span id="cf-email-error" className={styles.fieldError} role="alert">
              {errors.email}
            </span>
          )}
        </div>

        {/* Requirement 1.3: Phone field */}
        <div className={styles.fieldGroup}>
          <label htmlFor="cf-phone" className={styles.label}>
            Phone
          </label>
          <input
            id="cf-phone"
            type="tel"
            className={styles.input}
            value={fields.phone}
            onChange={handleChange('phone')}
            autoComplete="tel"
          />
        </div>

        {/* Requirement 1.4: Message textarea */}
        <div className={styles.fieldGroup}>
          <label htmlFor="cf-message" className={styles.label}>
            Message <span className={styles.required}>*</span>
          </label>
          <textarea
            id="cf-message"
            className={`${styles.textarea}${errors.message ? ` ${styles.inputError}` : ''}`}
            value={fields.message}
            onChange={handleChange('message')}
            rows={5}
            aria-describedby={errors.message ? 'cf-message-error' : undefined}
            aria-invalid={!!errors.message}
          />
          {/* Requirement 2.4: inline message error */}
          {errors.message && (
            <span id="cf-message-error" className={styles.fieldError} role="alert">
              {errors.message}
            </span>
          )}
        </div>

        {/* reCAPTCHA widget — hidden until Pro plan is active */}
        <div style={{ display: 'none' }}>
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={recaptchaSiteKey}
            onChange={handleRecaptchaChange}
          />
        </div>

        {/* Requirements 1.5, 4.3: submit button, disabled while submitting */}
        <button
          type="submit"
          className={styles.submitButton}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? 'Sending…' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}
