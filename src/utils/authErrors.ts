export const AUTH_MESSAGES = {
  INCORRECT_PASSWORD: 'Invalid email or password. Try again.',
  ACCOUNT_NOT_FOUND: 'No account found. Please sign up.',
  EMAIL_EXISTS: 'This email is already registered. Please log in.',
  PASSWORD_MISMATCH: 'Passwords do not match.',
  WEAK_PASSWORD: 'Please choose a stronger password.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  NETWORK_ERROR: 'Something went wrong. Please try again.',
  LOGIN_SUCCESS: 'Welcome back to MentoAI!',
  SIGNUP_SUCCESS: 'Your account has been created successfully!',
  RESET_SENT: 'Password reset instructions have been sent to your email.',
  LOGOUT_SUCCESS: 'You have been logged out successfully.',
} as const;

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /[0-9]/.test(password);
}

export function mapSupabaseAuthError(errorMessage?: string): string {
  const msg = (errorMessage ?? '').toLowerCase();

  if (msg.includes('invalid login credentials') || msg.includes('invalid password')) {
    return AUTH_MESSAGES.INCORRECT_PASSWORD;
  }
  if (msg.includes('user not found') || msg.includes('no user')) {
    return AUTH_MESSAGES.ACCOUNT_NOT_FOUND;
  }
  if (msg.includes('already registered') || msg.includes('already exists')) {
    return AUTH_MESSAGES.EMAIL_EXISTS;
  }
  if (msg.includes('password') && (msg.includes('weak') || msg.includes('at least'))) {
    return AUTH_MESSAGES.WEAK_PASSWORD;
  }
  if (msg.includes('invalid email') || msg.includes('unable to validate email')) {
    return AUTH_MESSAGES.INVALID_EMAIL;
  }
  if (msg.includes('email not confirmed')) {
    return 'Please verify your email address before signing in.';
  }
  return AUTH_MESSAGES.NETWORK_ERROR;
}
