import HCaptcha from '@hcaptcha/react-hcaptcha';
import { useContactForm } from './useContactForm';
import { SUBJECT_OPTIONS } from './validate';
import styles from './ContactForm.module.css';

export interface ContactFormProps {
  /** Web3Forms access key */
  accessKey: string;
  /** hCaptcha site key */
  hcaptchaSiteKey: string;
}

export function ContactForm({ accessKey, hcaptchaSiteKey }: ContactFormProps) {
  const {
    fields,
    errors,
    isSubmitting,
    submitStatus,
    hcaptchaRef,
    handleChange,
    handleCheckbox,
    handleHcaptchaVerify,
    handleHcaptchaExpire,
    handleSubmit,
  } = useContactForm(accessKey);

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <h2 className={styles.title}>Send Us a Message</h2>
        <p className={styles.subtitle}>Fill out the form below and we'll get back to you shortly.</p>

        <form onSubmit={handleSubmit} noValidate>
          {submitStatus === 'success' && (
            <div className={styles.successBanner} role="alert">
              ✓ Your message has been sent successfully. We'll be in touch soon!
            </div>
          )}
          {submitStatus === 'error' && (
            <div className={styles.errorBanner} role="alert">
              Something went wrong. Please try again.
            </div>
          )}

          {/* Full Name */}
          <div className={styles.fieldGroup}>
            <label htmlFor="cf-name" className={styles.label}>Full Name</label>
            <input
              id="cf-name"
              type="text"
              className={`${styles.input}${errors.name ? ` ${styles.inputError}` : ''}`}
              placeholder="Your full name"
              value={fields.name}
              onChange={handleChange('name')}
              autoComplete="name"
              aria-invalid={!!errors.name}
            />
            {errors.name && <span className={styles.fieldError} role="alert">{errors.name}</span>}
          </div>

          {/* Email Address */}
          <div className={styles.fieldGroup}>
            <label htmlFor="cf-email" className={styles.label}>Email Address</label>
            <input
              id="cf-email"
              type="email"
              className={`${styles.input}${errors.email ? ` ${styles.inputError}` : ''}`}
              placeholder="your@email.com"
              value={fields.email}
              onChange={handleChange('email')}
              autoComplete="email"
              aria-invalid={!!errors.email}
            />
            {errors.email && <span className={styles.fieldError} role="alert">{errors.email}</span>}
          </div>

          {/* Subject dropdown */}
          <div className={styles.fieldGroup}>
            <label htmlFor="cf-subject" className={styles.label}>Subject</label>
            <div className={styles.selectWrapper}>
              <select
                id="cf-subject"
                className={`${styles.select}${errors.subject ? ` ${styles.inputError}` : ''}`}
                value={fields.subject}
                onChange={handleChange('subject')}
                aria-invalid={!!errors.subject}
              >
                <option value="" disabled>How can we help you?</option>
                {SUBJECT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
              <span className={styles.selectArrow}>&#8964;</span>
            </div>
            {errors.subject && <span className={styles.fieldError} role="alert">{errors.subject}</span>}
          </div>

          {/* Message */}
          <div className={styles.fieldGroup}>
            <label htmlFor="cf-message" className={styles.label}>Message</label>
            <textarea
              id="cf-message"
              className={`${styles.textarea}${errors.message ? ` ${styles.inputError}` : ''}`}
              placeholder="Please describe your question or issue in detail..."
              value={fields.message}
              onChange={handleChange('message')}
              rows={6}
              aria-invalid={!!errors.message}
            />
            {errors.message && <span className={styles.fieldError} role="alert">{errors.message}</span>}
          </div>

          {/* hCaptcha */}
          <div className={styles.fieldGroup}>
            <HCaptcha
              sitekey={hcaptchaSiteKey}
              reCaptchaCompat={false}
              onVerify={handleHcaptchaVerify}
              onExpire={handleHcaptchaExpire}
              ref={hcaptchaRef}
            />
            {errors.hcaptcha && (
              <span className={styles.fieldError} role="alert">{errors.hcaptcha}</span>
            )}
          </div>

          {/* Privacy Policy checkbox */}
          <div className={styles.checkboxGroup}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={fields.privacyPolicy}
                onChange={handleCheckbox}
                aria-invalid={!!errors.privacyPolicy}
              />
              <span>
                I agree to the{' '}
                <a href="#" className={styles.privacyLink}>Privacy Policy</a>
              </span>
            </label>
            {errors.privacyPolicy && (
              <span className={styles.fieldError} role="alert">{errors.privacyPolicy}</span>
            )}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className={styles.submitButton}
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? 'Sending…' : <>Send Message <span className={styles.sendIcon}>&#10148;</span></>}
          </button>

          {/* Security note */}
          <p className={styles.securityNote}>
            🔒 Your information is secure and will never be shared.
          </p>
        </form>
      </div>
    </div>
  );
}
