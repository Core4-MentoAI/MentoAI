import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ApiError, ApiNetworkError, apiClient } from '../lib/api';
import { clearAuthToken, getAuthToken, saveAuthToken } from '../lib/authToken';
import { AUTH_MESSAGES } from '../utils/authErrors';

export type AuthModalTab = 'login' | 'signup' | 'forgot';

export interface AuthenticatedUser {
  id: string;
  email: string;
  full_name: string;
  user_metadata: { full_name: string; college: string };
}

interface SignUpPayload {
  fullName: string;
  college: string;
  email: string;
  password: string;
}

interface BackendUser {
  id: string;
  email: string;
  full_name: string;
}

interface StudentProfile {
  institution?: string | null;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
}

interface AuthResult {
  ok: boolean;
  message: string;
  needsEmailVerification?: boolean;
}

interface AuthContextValue {
  user: AuthenticatedUser | null;
  loading: boolean;
  authModalOpen: boolean;
  authModalTab: AuthModalTab;
  authModalDismissible: boolean;
  openAuthModal: (tab?: AuthModalTab, dismissible?: boolean) => void;
  closeAuthModal: () => void;
  setAuthModalTab: (tab: AuthModalTab) => void;
  signInWithEmail: (email: string, password: string, rememberMe?: boolean) => Promise<AuthResult>;
  signUpWithEmail: (payload: SignUpPayload) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  sendPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function authenticationError(error: unknown, operation: 'login' | 'signup'): string {
  if (error instanceof ApiNetworkError) return error.message;
  if (error instanceof ApiError) {
    if (error.status === 401) return AUTH_MESSAGES.INCORRECT_PASSWORD;
    if (error.status === 409) return AUTH_MESSAGES.EMAIL_EXISTS;
    if (error.status === 422) return error.message || 'Please check the information you entered.';
    if (error.status >= 500) return 'The authentication service is temporarily unavailable. Please try again.';
    return error.message || (operation === 'login' ? AUTH_MESSAGES.INCORRECT_PASSWORD : AUTH_MESSAGES.NETWORK_ERROR);
  }
  return error instanceof Error ? error.message : AUTH_MESSAGES.NETWORK_ERROR;
}

function toAuthenticatedUser(user: BackendUser, institution = ''): AuthenticatedUser {
  return {
    ...user,
    user_metadata: { full_name: user.full_name, college: institution },
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTabState] = useState<AuthModalTab>('login');
  const [authModalDismissible, setAuthModalDismissible] = useState(true);

  const fetchAuthenticatedUser = useCallback(async (token?: string): Promise<AuthenticatedUser> => {
    const options = token ? { token } : {};
    const backendUser = await apiClient.get<BackendUser>('/auth/me', options);
    let institution = '';
    try {
      const profile = await apiClient.get<StudentProfile>('/students/me', options);
      institution = profile.institution ?? '';
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) throw error;
    }
    return toAuthenticatedUser(backendUser, institution);
  }, []);

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      const token = getAuthToken();
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const restoredUser = await fetchAuthenticatedUser(token);
        if (active) setUser(restoredUser);
      } catch {
        // A network outage should not destroy a possibly valid token; 401 handling clears invalid tokens.
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    const handleAuthExpired = () => {
      clearAuthToken();
      setUser(null);
      setLoading(false);
    };
    window.addEventListener('careerbridge:auth-expired', handleAuthExpired);
    void restoreSession();
    return () => {
      active = false;
      window.removeEventListener('careerbridge:auth-expired', handleAuthExpired);
    };
  }, [fetchAuthenticatedUser]);

  const openAuthModal = useCallback((tab: AuthModalTab = 'login', dismissible = true) => {
    setAuthModalTabState(tab);
    setAuthModalDismissible(dismissible);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthModalDismissible(true);
  }, []);

  const setAuthModalTab = useCallback((tab: AuthModalTab) => setAuthModalTabState(tab), []);

  const signInWithEmail = useCallback(async (
    email: string,
    password: string,
    rememberMe = true
  ): Promise<AuthResult> => {
    try {
      const response = await apiClient.post<TokenResponse>('/auth/login', {
        email: email.trim(),
        password,
      });
      saveAuthToken(response.access_token, rememberMe);
      const authenticatedUser = await fetchAuthenticatedUser(response.access_token);
      setUser(authenticatedUser);
      closeAuthModal();
      return { ok: true, message: AUTH_MESSAGES.LOGIN_SUCCESS };
    } catch (error) {
      return { ok: false, message: authenticationError(error, 'login') };
    }
  }, [closeAuthModal, fetchAuthenticatedUser]);

  const signUpWithEmail = useCallback(async ({
    fullName,
    college,
    email,
    password,
  }: SignUpPayload): Promise<AuthResult> => {
    try {
      const response = await apiClient.post<TokenResponse>('/auth/register', {
        email: email.trim(),
        password,
        full_name: fullName.trim(),
      });
      saveAuthToken(response.access_token, true);

      let profileSaveFailed = false;
      try {
        await apiClient.put('/students/me', { institution: college.trim() }, { token: response.access_token });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) throw error;
        profileSaveFailed = true;
      }

      const authenticatedUser = await fetchAuthenticatedUser(response.access_token);
      setUser(authenticatedUser);
      closeAuthModal();
      return {
        ok: true,
        message: profileSaveFailed
          ? `${AUTH_MESSAGES.SIGNUP_SUCCESS} Your college information could not be saved; you can update it later.`
          : AUTH_MESSAGES.SIGNUP_SUCCESS,
        needsEmailVerification: false,
      };
    } catch (error) {
      return { ok: false, message: authenticationError(error, 'signup') };
    }
  }, [closeAuthModal, fetchAuthenticatedUser]);

  const signInWithGoogle = useCallback(async (): Promise<AuthResult> => ({
    ok: false,
    message: 'Google sign-in is currently unavailable because the backend does not provide Google OAuth.',
  }), []);

  const sendPasswordReset = useCallback(async (_email: string): Promise<AuthResult> => ({
    ok: false,
    message: 'Password reset is currently unavailable because the backend does not provide a password-reset endpoint.',
  }), []);

  const updatePassword = useCallback(async (_newPassword: string): Promise<AuthResult> => ({
    ok: false,
    message: 'Password changes are currently unavailable because the backend does not provide a password-reset endpoint.',
  }), []);

  const signOut = useCallback(async (): Promise<AuthResult> => {
    clearAuthToken();
    setUser(null);
    return { ok: true, message: AUTH_MESSAGES.LOGOUT_SUCCESS };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authModalOpen,
        authModalTab,
        authModalDismissible,
        openAuthModal,
        closeAuthModal,
        setAuthModalTab,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        sendPasswordReset,
        updatePassword,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

