import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useContactForm } from './useContactForm';

// Mock react-google-recaptcha so the hook can be tested without the widget
vi.mock('react-google-recaptcha', () => ({
  default: vi.fn(),
}));

const ACCESS_KEY = 'test-access-key';

const validFields = {
  name: 'Alice',
  email: 'alice@example.com',
  phone: '555-1234',
  message: 'Hello there',
};

describe('useContactForm', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initialises with empty fields and idle status', () => {
    const { result } = renderHook(() => useContactForm(ACCESS_KEY));
    expect(result.current.fields).toEqual({ name: '', email: '', phone: '', message: '' });
    expect(result.current.errors).toEqual({});
    expect(result.current.isSubmitting).toBe(false);
    expect(result.current.submitStatus).toBe('idle');
    expect(result.current.recaptchaToken).toBeNull();
  });

  it('handleChange updates the correct field', () => {
    const { result } = renderHook(() => useContactForm(ACCESS_KEY));
    act(() => {
      result.current.handleChange('name')({
        target: { value: 'Bob' },
      } as React.ChangeEvent<HTMLInputElement>);
    });
    expect(result.current.fields.name).toBe('Bob');
  });

  it('handleRecaptchaChange stores the token', () => {
    const { result } = renderHook(() => useContactForm(ACCESS_KEY));
    act(() => {
      result.current.handleRecaptchaChange('my-token');
    });
    expect(result.current.recaptchaToken).toBe('my-token');
  });

  it('handleSubmit sets validation errors and does not call fetch when fields are invalid', async () => {
    const { result } = renderHook(() => useContactForm(ACCESS_KEY));
    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as unknown as React.FormEvent);
    });
    expect(result.current.errors.name).toBeDefined();
    expect(result.current.errors.email).toBeDefined();
    expect(result.current.errors.message).toBeDefined();
    expect(result.current.errors.recaptcha).toBeDefined();
    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
  });

  it('handleSubmit sets submitStatus to success and clears fields on API success', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      json: async () => ({ success: true }),
    } as Response);

    const { result } = renderHook(() => useContactForm(ACCESS_KEY));

    // Fill in valid fields and token
    act(() => {
      result.current.handleChange('name')({ target: { value: validFields.name } } as React.ChangeEvent<HTMLInputElement>);
      result.current.handleChange('email')({ target: { value: validFields.email } } as React.ChangeEvent<HTMLInputElement>);
      result.current.handleChange('phone')({ target: { value: validFields.phone } } as React.ChangeEvent<HTMLInputElement>);
      result.current.handleChange('message')({ target: { value: validFields.message } } as React.ChangeEvent<HTMLTextAreaElement>);
      result.current.handleRecaptchaChange('token-xyz');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as unknown as React.FormEvent);
    });

    expect(result.current.submitStatus).toBe('success');
    expect(result.current.fields).toEqual({ name: '', email: '', phone: '', message: '' });
    expect(result.current.recaptchaToken).toBeNull();
  });

  it('handleSubmit sets submitStatus to error and re-enables submit on API error', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      json: async () => ({ success: false }),
    } as Response);

    const { result } = renderHook(() => useContactForm(ACCESS_KEY));

    act(() => {
      result.current.handleChange('name')({ target: { value: validFields.name } } as React.ChangeEvent<HTMLInputElement>);
      result.current.handleChange('email')({ target: { value: validFields.email } } as React.ChangeEvent<HTMLInputElement>);
      result.current.handleChange('message')({ target: { value: validFields.message } } as React.ChangeEvent<HTMLTextAreaElement>);
      result.current.handleRecaptchaChange('token-xyz');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as unknown as React.FormEvent);
    });

    expect(result.current.submitStatus).toBe('error');
    expect(result.current.isSubmitting).toBe(false);
  });

  it('handleSubmit sets submitStatus to error and re-enables submit on network error', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error('Network failure'));

    const { result } = renderHook(() => useContactForm(ACCESS_KEY));

    act(() => {
      result.current.handleChange('name')({ target: { value: validFields.name } } as React.ChangeEvent<HTMLInputElement>);
      result.current.handleChange('email')({ target: { value: validFields.email } } as React.ChangeEvent<HTMLInputElement>);
      result.current.handleChange('message')({ target: { value: validFields.message } } as React.ChangeEvent<HTMLTextAreaElement>);
      result.current.handleRecaptchaChange('token-xyz');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as unknown as React.FormEvent);
    });

    expect(result.current.submitStatus).toBe('error');
    expect(result.current.isSubmitting).toBe(false);
  });
});
