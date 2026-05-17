import { describe, it, expect } from 'vitest';
import { validate, FormFields } from './validate';

const validFields: FormFields = {
  name: 'Alice',
  email: 'alice@example.com',
  phone: '555-1234',
  message: 'Hello there',
};

describe('validate', () => {
  it('returns no errors for fully valid input with a reCAPTCHA token', () => {
    const errors = validate(validFields, 'token-abc');
    expect(errors).toEqual({});
  });

  it('returns a name error when name is empty', () => {
    const errors = validate({ ...validFields, name: '' }, 'token-abc');
    expect(errors.name).toBeDefined();
  });

  it('returns a name error when name is whitespace only', () => {
    const errors = validate({ ...validFields, name: '   ' }, 'token-abc');
    expect(errors.name).toBeDefined();
  });

  it('returns an email error when email is empty', () => {
    const errors = validate({ ...validFields, email: '' }, 'token-abc');
    expect(errors.email).toBeDefined();
  });

  it('returns an email error when email format is invalid', () => {
    const errors = validate({ ...validFields, email: 'not-an-email' }, 'token-abc');
    expect(errors.email).toBeDefined();
  });

  it('does not return an email error for a valid email', () => {
    const errors = validate({ ...validFields, email: 'user@domain.co' }, 'token-abc');
    expect(errors.email).toBeUndefined();
  });

  it('returns a message error when message is empty', () => {
    const errors = validate({ ...validFields, message: '' }, 'token-abc');
    expect(errors.message).toBeDefined();
  });

  it('returns a message error when message is whitespace only', () => {
    const errors = validate({ ...validFields, message: '\t' }, 'token-abc');
    expect(errors.message).toBeDefined();
  });

  it('returns a recaptcha error when token is null', () => {
    const errors = validate(validFields, null);
    expect(errors.recaptcha).toBeDefined();
  });

  it('does not return a recaptcha error when token is a non-null string', () => {
    const errors = validate(validFields, 'some-token');
    expect(errors.recaptcha).toBeUndefined();
  });

  it('phone field is optional — no error when phone is empty', () => {
    const errors = validate({ ...validFields, phone: '' }, 'token-abc');
    expect(errors).toEqual({});
  });

  it('returns multiple errors when multiple fields are invalid', () => {
    const errors = validate({ name: '', email: '', phone: '', message: '' }, null);
    expect(errors.name).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.message).toBeDefined();
    expect(errors.recaptcha).toBeDefined();
  });
});
