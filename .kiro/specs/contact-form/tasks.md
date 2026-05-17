# Implementation Plan: Contact Form

## Overview

Implement a self-contained React `ContactForm` component with client-side validation, Google reCAPTCHA v2, Web3Forms API submission, and scoped CSS styling. Logic is encapsulated in a `useContactForm` custom hook; a pure `validate` function handles all validation rules.

## Tasks

- [x] 1. Set up project dependencies and file structure
  - Install `react-google-recaptcha` and `fast-check` (dev dependency)
  - Create `src/components/ContactForm/` directory with `ContactForm.tsx`, `useContactForm.ts`, `validate.ts`, `ContactForm.module.css` (or inline styles), and `index.ts`
  - _Requirements: 1.1–1.5, 3.1_

- [x] 2. Implement the `validate` function
  - [x] 2.1 Write `validate.ts` with all validation rules
    - Required check for `name`, `email`, `message`
    - Email format check using `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
    - Non-null check for `recaptchaToken`
    - Returns a `FormErrors` object (empty = valid)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ]* 2.2 Write property test for Property 1: required fields empty → validation error
    - **Property 1: Required fields empty → validation error**
    - **Validates: Requirements 2.1, 2.2, 2.4**
    - Use `fc.record` with at least one required field as `fc.constantFrom('', '  ', '\t')`

  - [ ]* 2.3 Write property test for Property 2: invalid email format → validation error
    - **Property 2: Invalid email format → validation error**
    - **Validates: Requirements 2.3**
    - Use `fc.string()` filtered to exclude valid email patterns

  - [ ]* 2.4 Write property test for Property 3: null reCAPTCHA token → validation error
    - **Property 3: Missing reCAPTCHA token → validation error**
    - **Validates: Requirements 2.5, 3.2**
    - Any `fc.record` for fields, token fixed to `null`

- [x] 3. Implement the `useContactForm` hook
  - [x] 3.1 Write `useContactForm.ts` with form field state, `handleChange`, `handleRecaptchaChange`, and `recaptchaRef`
    - Initialize `fields` to `initialFields`, `errors` to `{}`, `isSubmitting` to `false`, `submitStatus` to `'idle'`
    - _Requirements: 1.1–1.5_

  - [x] 3.2 Implement `handleSubmit` in `useContactForm`
    - Run `validate()`; if errors exist, set them and return early
    - Set `isSubmitting = true`, POST to `https://api.web3forms.com/submit` with full payload
    - On success: set `submitStatus = 'success'`, clear fields, reset reCAPTCHA ref
    - On API error or network error: set `submitStatus = 'error'`, set `isSubmitting = false`
    - _Requirements: 3.2, 3.3, 4.1, 4.2, 4.3, 5.1, 5.2, 5.3, 6.1, 6.2, 6.3_

  - [ ]* 3.3 Write property test for Property 4: valid payload completeness
    - **Property 4: Valid submission payload completeness**
    - **Validates: Requirements 4.1, 4.2**
    - Use `fc.record` of valid fields + non-null token; assert fetch body contains all required keys

  - [ ]* 3.4 Write property test for Property 5: successful submission clears state
    - **Property 5: Successful submission clears state**
    - **Validates: Requirements 5.2, 5.3**
    - Mock fetch to return success; assert all fields reset to `''` and token to `null`

  - [ ]* 3.5 Write property test for Property 6: submission error re-enables submit button
    - **Property 6: Submission error re-enables submit button**
    - **Validates: Requirements 6.3**
    - Mock fetch to return error or throw; assert `isSubmitting === false` after settling

- [x] 4. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement the `ContactForm` component and styling
  - [x] 5.1 Write `ContactForm.tsx` rendering all fields, reCAPTCHA widget, and submit button
    - Wire all props and handlers from `useContactForm`
    - Render inline validation error messages adjacent to each field
    - Render form-level success/error banner based on `submitStatus`
    - Disable submit button when `isSubmitting === true`
    - _Requirements: 1.1–1.5, 2.1–2.5, 3.1, 4.3, 5.1, 6.1, 6.2_

  - [x] 5.2 Add scoped CSS styling
    - Clean, readable layout with no external CSS framework
    - Validation errors in red, adjacent to the relevant field
    - Success message in green or a distinct banner style
    - _Requirements: 7.1, 7.2, 7.3_

  - [ ]* 5.3 Write unit tests for `ContactForm` rendering and interaction
    - Form renders all required fields (name, email, phone, message, submit button, reCAPTCHA)
    - Submit button disabled while `isSubmitting` is `true`
    - Success message displayed after API success
    - Error message displayed after API error and network error
    - Validation error messages appear adjacent to the relevant field
    - _Requirements: 1.1–1.5, 4.3, 5.1, 6.1, 6.2, 7.2, 7.3_

- [x] 6. Wire up and export the component
  - Export `ContactForm` from `index.ts`
  - Ensure `ContactFormProps` (`accessKey`, `recaptchaSiteKey`) are passed through correctly
  - _Requirements: 4.1, 4.2_

- [x] 7. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use `fast-check` with a minimum of 100 iterations each
- Tag each property test with `// Feature: contact-form, Property {N}: {property_text}`
- Mock `fetch` with `vi.fn()` / `jest.fn()` and mock `react-google-recaptcha` in all component tests
