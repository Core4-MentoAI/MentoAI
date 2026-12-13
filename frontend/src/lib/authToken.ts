const AUTH_TOKEN_KEY = 'careerbridge_access_token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || sessionStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveAuthToken(token: string, rememberMe: boolean): void {
  clearAuthToken();
  try {
    (rememberMe ? localStorage : sessionStorage).setItem(AUTH_TOKEN_KEY, token);
  } catch {
    throw new Error('Your browser could not store the sign-in session. Check its storage settings and try again.');
  }
}

export function clearAuthToken(): void {
  try { localStorage.removeItem(AUTH_TOKEN_KEY); } catch {}
  try { sessionStorage.removeItem(AUTH_TOKEN_KEY); } catch {}
}
