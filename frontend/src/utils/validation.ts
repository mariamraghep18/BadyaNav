const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,40}$/;

export interface LoginValidationResult {
  isValid: boolean;
  identifierError?: 'required' | 'invalid-format';
  passwordError?: 'required' | 'too-short';
  identifierType?: 'email' | 'username';
}

export function validateLoginInput(identifier: string, password: string): LoginValidationResult {
  const trimmedIdentifier = identifier.trim();
  const result: LoginValidationResult = { isValid: true };

  if (!trimmedIdentifier) {
    result.isValid = false;
    result.identifierError = 'required';
  } else if (trimmedIdentifier.includes('@')) {
    if (!EMAIL_REGEX.test(trimmedIdentifier)) {
      result.isValid = false;
      result.identifierError = 'invalid-format';
    } else {
      result.identifierType = 'email';
    }
  } else if (!USERNAME_REGEX.test(trimmedIdentifier)) {
    result.isValid = false;
    result.identifierError = 'invalid-format';
  } else {
    result.identifierType = 'username';
  }

  if (!password) {
    result.isValid = false;
    result.passwordError = 'required';
  } else if (password.length < 6) {
    result.isValid = false;
    result.passwordError = 'too-short';
  }

  return result;
}
