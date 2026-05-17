# Design Document: Contact Form

## Overview

The contact form is a self-contained React component (`ContactForm`) that collects user inquiries and delivers them via the Web3Forms API. It includes client-side validation, Google reCAPTCHA v2 spam protection, submission state management, and inline success/error feedback — all styled with scoped CSS-in-JS or a CSS module, requiring no external CSS framework.

The component is designed to be dropped into any React application with minimal configuration: the consumer provides a Web3Forms access key and optionally a reCAPTCHA site key via props or environment variables.

## Architecture

The component follows a single-responsibility, hook-driven architecture:

```
ContactForm (component)
  ├── useContactForm (custom hook) — owns all state and logic
  │     ├── form field state
  │     ├── validation logic
  │     ├── submission logic (fetch → Web3Forms API)
  │     └── reCAPTCHA token state
  └── JSX rendering
        ├── <NameField />
        ├── <EmailField />
        ├── <PhoneField />
        ├── <MessageField />
        ├── <ReCAPTCHA /> (react-google-recaptcha)
        └── <SubmitButton />
```

Separating logic into `useContactForm` keeps the JSX thin and makes the business logic independently testable without rendering.

```mermaid
sequenceDiagram
    participant User
    participant ContactForm
    participant Validator
    participant reCAPTCHA
    participant Web3FormsAPI

    User->>ContactForm: Fill fields & complete reCAPTCHA
    User->>ContactForm: Click Submit
    ContactForm->>Validator: Validate fields + reCAPTCHA token
    alt Validation fails
        Validator-->>ContactForm: Return field errors
        ContactForm-->>User: Display inline error messages
    else Validation passes
        ContactForm->>ContactForm: Disable submit button
        ContactForm->>Web3FormsAPI: POST payload (name, email, phone, message, token, access_key)
        alt API success
            Web3FormsAPI-->>ContactForm: { success: true }
            ContactForm->>reCAPTCHA: Reset widget
            ContactForm-->>User: Show success message, clear fields
        else API error / network error
            Web3FormsAPI-->>ContactForm: Error response or network failure
            ContactForm-->>User: Show error message, re-enable submit button
        end
    end
```

## Components and Interfaces

### `ContactForm` Component

```tsx
interface ContactFormProps {
  /** Web3Forms access key — routes submissions to the recipient email */
  accessKey: string;
  /** Google reCAPTCHA v2 site key */
  recaptchaSiteKey: string;
}
```

Renders the full form UI. Delegates all state and logic to `useContactForm`.

### `useContactForm` Hook

```ts
interface FormFields {
  name: string;
  email: string;
  phone: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
  recaptcha?: string;
}

interface UseContactFormReturn {
  fields: FormFields;
  errors: FormErrors;
  isSubmitting: boolean;
  submitStatus: 'idle' | 'success' | 'error';
  recaptchaToken: string | null;
  handleChange: (field: keyof FormFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleRecaptchaChange: (token: string | null) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  recaptchaRef: React.RefObject<ReCAPTCHA>;
}
```

### `validate` Function

```ts
function validate(fields: FormFields, recaptchaToken: string | null): FormErrors
```

Pure function — takes field values and the reCAPTCHA token, returns an errors object. Empty object means valid. This is the only place validation rules live.

### Web3Forms API Contract

- Endpoint: `https://api.web3forms.com/submit`
- Method: `POST`
- Content-Type: `application/json`
- Request body:

```ts
interface Web3FormsPayload {
  access_key: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  'h-captcha-response': string; // reCAPTCHA token
}
```

- Success response: `{ success: true, message: string }`
- Error response: `{ success: false, message: string }` or HTTP error status

## Data Models

### Form State

```ts
// Managed inside useContactForm
const initialFields: FormFields = {
  name: '',
  email: '',
  phone: '',
  message: '',
};

type SubmitStatus = 'idle' | 'success' | 'error';
```

### Validation Rules

| Field     | Required | Additional Rule                        |
|-----------|----------|----------------------------------------|
| name      | yes      | —                                      |
| email     | yes      | Must match standard email regex        |
| phone     | no       | —                                      |
| message   | yes      | —                                      |
| recaptcha | yes      | Token must be non-null                 |

Email validation regex: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`

### reCAPTCHA State

The reCAPTCHA token is stored as `string | null`. It is set to a string when the user completes the challenge, and reset to `null` after a successful submission (by calling `recaptchaRef.current.reset()`).


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Required fields empty → validation error

*For any* combination of form fields where at least one required field (name, email, or message) is an empty or whitespace-only string, `validate()` must return a non-empty errors object containing an error entry for that field.

**Validates: Requirements 2.1, 2.2, 2.4**

### Property 2: Invalid email format → validation error

*For any* string that does not match the standard email format (i.e., does not contain exactly one `@` with non-empty local and domain parts), `validate()` must return an error for the email field.

**Validates: Requirements 2.3**

### Property 3: Missing reCAPTCHA token → validation error

*For any* form field values, when the reCAPTCHA token is `null`, `validate()` must return an error for the recaptcha field.

**Validates: Requirements 2.5, 3.2**

### Property 4: Valid submission payload completeness

*For any* valid form state (all required fields non-empty, valid email, non-null reCAPTCHA token), when the form is submitted, the POST request body must contain `name`, `email`, `phone`, `message`, the reCAPTCHA token, and the `access_key`.

**Validates: Requirements 4.1, 4.2**

### Property 5: Successful submission clears state

*For any* valid form submission that receives a success response from the API, the resulting form state must have all fields reset to empty strings and the reCAPTCHA token reset to `null`.

**Validates: Requirements 5.2, 5.3**

### Property 6: Submission error re-enables submit button

*For any* submission attempt that results in either an API error response or a network error, `isSubmitting` must be `false` after the error is handled (i.e., the submit button must not remain disabled).

**Validates: Requirements 6.3**

## Error Handling

| Scenario | Handling |
|---|---|
| Required field empty on submit | `validate()` returns field-level error; displayed inline; submission blocked |
| Invalid email format on submit | `validate()` returns email error; displayed inline; submission blocked |
| reCAPTCHA not completed on submit | `validate()` returns recaptcha error; displayed inline; submission blocked |
| API returns `{ success: false }` | `submitStatus` set to `'error'`; error message shown; button re-enabled |
| `fetch` throws (network error) | Caught in try/catch; `submitStatus` set to `'error'`; error message shown; button re-enabled |
| API returns non-2xx HTTP status | Treated as error; same handling as API error above |

Error messages are displayed inline, adjacent to the relevant field for validation errors, and as a form-level banner for submission errors. The submit button is disabled only during an active in-flight request (`isSubmitting === true`) and is always re-enabled after the request settles.

## Testing Strategy

### Dual Testing Approach

Both unit/example tests and property-based tests are required. They are complementary:
- Unit/example tests verify specific scenarios, integration points, and edge cases
- Property-based tests verify universal rules across many generated inputs

### Property-Based Testing

Use **fast-check** (TypeScript/JavaScript) as the property-based testing library. Each property test must run a minimum of 100 iterations.

Each property test must be tagged with a comment in this format:
`// Feature: contact-form, Property {N}: {property_text}`

Property test mapping:

| Design Property | Test Description | fast-check Arbitraries |
|---|---|---|
| Property 1 | Required field empty → error | `fc.record` with at least one required field as `fc.constantFrom('', '  ', '\t')` |
| Property 2 | Invalid email → error | `fc.string()` filtered to exclude valid email patterns |
| Property 3 | Null reCAPTCHA token → error | Any `fc.record` for fields, token fixed to `null` |
| Property 4 | Valid payload completeness | `fc.record` of valid fields + non-null token; assert fetch body |
| Property 5 | Success clears state | Valid fields + mocked success response; assert post-submit state |
| Property 6 | Error re-enables button | Valid fields + mocked error response; assert `isSubmitting === false` |

### Unit / Example Tests

Focus on specific scenarios not covered by properties:

- Form renders all required fields (name, email, phone, message textarea, submit button, reCAPTCHA widget)
- Submit button is disabled while `isSubmitting` is `true`
- Success message is displayed after API success response
- Error message is displayed after API error response
- Error message is displayed after network error (fetch throws)
- Validation error messages appear adjacent to the relevant field in the DOM
- reCAPTCHA widget is present in the rendered form

### Test Setup Notes

- Mock `fetch` using `vi.fn()` (Vitest) or `jest.fn()` (Jest)
- Mock `react-google-recaptcha` to avoid loading the actual widget in tests
- Test `validate()` in isolation (pure function — no rendering needed for property tests)
- Test `useContactForm` using `@testing-library/react`'s `renderHook` for hook-level tests
- Test the full `ContactForm` component using `@testing-library/react` for integration/example tests
