# Requirements Document

## Introduction

A React contact form component that allows users to submit inquiries via the Web3Forms API. The form collects name, email, phone, and message from the user, protects against spam using Google reCAPTCHA v2 (checkbox), and delivers submissions to a designated email address. On successful submission, the user sees a confirmation message and the form is cleared.

## Glossary

- **ContactForm**: The React component that renders and manages the contact form UI and submission logic.
- **Web3Forms_API**: The third-party HTTP API used to deliver form submissions to the recipient email address.
- **reCAPTCHA**: Google's reCAPTCHA v2 widget embedded in the form to verify the user is not a bot.
- **Validator**: The client-side logic responsible for checking field values before submission.
- **User**: A person filling out and submitting the contact form.

## Requirements

### Requirement 1: Form Fields

**User Story:** As a User, I want to fill in my contact details and message, so that I can reach out through the website.

#### Acceptance Criteria

1. THE ContactForm SHALL render a Name input field.
2. THE ContactForm SHALL render an Email input field.
3. THE ContactForm SHALL render a Phone input field.
4. THE ContactForm SHALL render a Message textarea field.
5. THE ContactForm SHALL render a submit button.

---

### Requirement 2: Field Validation

**User Story:** As a User, I want to be informed when I leave required fields empty, so that I can correct my input before submitting.

#### Acceptance Criteria

1. WHEN the User submits the form with the Name field empty, THE Validator SHALL display an error message indicating the Name field is required.
2. WHEN the User submits the form with the Email field empty, THE Validator SHALL display an error message indicating the Email field is required.
3. WHEN the User submits the form with the Email field containing an invalid email format, THE Validator SHALL display an error message indicating a valid email address is required.
4. WHEN the User submits the form with the Message field empty, THE Validator SHALL display an error message indicating the Message field is required.
5. WHEN the User submits the form without completing the reCAPTCHA challenge, THE Validator SHALL display an error message indicating the reCAPTCHA must be completed.

---

### Requirement 3: Spam Protection

**User Story:** As a site owner, I want spam submissions blocked, so that I only receive genuine inquiries.

#### Acceptance Criteria

1. THE ContactForm SHALL embed a Google reCAPTCHA v2 checkbox widget.
2. WHEN the User has not completed the reCAPTCHA challenge, THE ContactForm SHALL prevent form submission.
3. WHEN the User completes the reCAPTCHA challenge, THE ContactForm SHALL allow submission to proceed to validation and API call.

---

### Requirement 4: Form Submission

**User Story:** As a User, I want my message delivered to the site owner, so that they can respond to my inquiry.

#### Acceptance Criteria

1. WHEN all fields are valid and the reCAPTCHA is completed, THE ContactForm SHALL send a POST request to the Web3Forms_API endpoint with the Name, Email, Phone, Message, and reCAPTCHA token.
2. THE ContactForm SHALL include the Web3Forms access key in every submission payload so that the Web3Forms_API routes the message to the correct recipient email address.
3. WHILE a submission request is in progress, THE ContactForm SHALL disable the submit button to prevent duplicate submissions.

---

### Requirement 5: Success Feedback

**User Story:** As a User, I want confirmation that my message was sent, so that I know the submission was successful.

#### Acceptance Criteria

1. WHEN the Web3Forms_API returns a success response, THE ContactForm SHALL display a success message to the User.
2. WHEN the Web3Forms_API returns a success response, THE ContactForm SHALL clear all form fields.
3. WHEN the Web3Forms_API returns a success response, THE ContactForm SHALL reset the reCAPTCHA widget.

---

### Requirement 6: Error Feedback

**User Story:** As a User, I want to be notified if my submission fails, so that I can try again.

#### Acceptance Criteria

1. IF the Web3Forms_API returns an error response, THEN THE ContactForm SHALL display an error message informing the User that the submission failed and they should try again.
2. IF a network error occurs during submission, THEN THE ContactForm SHALL display an error message informing the User that the submission could not be completed.
3. WHEN an error occurs during submission, THE ContactForm SHALL re-enable the submit button so the User can retry.

---

### Requirement 7: Styling

**User Story:** As a User, I want the form to look clean and professional, so that it is easy and pleasant to use.

#### Acceptance Criteria

1. THE ContactForm SHALL apply self-contained CSS styling that produces a clean, readable layout without relying on an external CSS framework.
2. THE ContactForm SHALL display validation error messages in a visually distinct style (e.g. red text) adjacent to the relevant field.
3. THE ContactForm SHALL display the success message in a visually distinct style (e.g. green text or banner) after a successful submission.
