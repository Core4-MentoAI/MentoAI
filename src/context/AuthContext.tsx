import React, { createContext, useContext, useState } from 'react';
import { AUTH_MESSAGES } from '../utils/authErrors';

export type AuthModalTab = 'login' | 'signup' | 'forgot';

export interface DemoUser {
  id: string;
  email: string;
  user_metadata: {
    full_name: string;
    college: string;
  };
}

interface SignUpPayload {
  fullName: string;
  college: string;
  email: string;
  password: string;
}

interface AuthResult {
  ok: boolean;
  message: string;
  needsEmailVerification?: boolean;
}

interface AuthContextValue {
  user: DemoUser | null;
  loading: boolean;
  authModalOpen: boolean;
  authModalTab: AuthModalTab;
  authModalDismissible: boolean;
  openAuthModal: (tab?: AuthModalTab, dismissible?: boolean) => void;
  closeAuthModal: () => void;
  setAuthModalTab: (tab: AuthModalTab) => void;
  signInWithEmail: (email: string, password: string) => Promise<AuthResult>;
  signUpWithEmail: (payload: SignUpPayload) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  sendPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
}

const DEMO_USER_KEY = 'mentoai_demo_user';

const DEFAULT_DEMO_USER: DemoUser = {
  id: 'demo-student-1',
  email: 'aarav.sharma@university.edu',
  user_metadata: {
    full_name: 'Aarav Sharma',
    college: 'National Institute of Technology',
  },
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<DemoUser | null>(() => {
    try {
      const saved = localStorage.getItem(DEMO_USER_KEY);
      if (saved) return JSON.parse(saved) as DemoUser;
    } catch {}
    return DEFAULT_DEMO_USER;
  });

  const [loading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<AuthModalTab>('login');
  const [authModalDismissible, setAuthModalDismissible] = useState(true);

  const persistUser = (nextUser: DemoUser | null) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(DEMO_USER_KEY);
    }
  };

  const openAuthModal = (tab: AuthModalTab = 'login', dismissible = true) => {
    setAuthModalTab(tab);
    setAuthModalDismissible(dismissible);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setAuthModalDismissible(true);
  };

  const signInWithEmail = async (email: string, _password: string): Promise<AuthResult> => {
    const nextUser: DemoUser = {
      id: 'demo-student-1',
      email: email.trim(),
      user_metadata: {
        full_name: email.split('@')[0].replace(/[._-]/g, ' ') || 'Aarav Sharma',
        college: 'National Institute of Technology',
      },
    };
    persistUser(nextUser);
    setAuthModalOpen(false);
    return { ok: true, message: AUTH_MESSAGES.LOGIN_SUCCESS };
  };

  const signUpWithEmail = async ({
    fullName,
    college,
    email,
  }: SignUpPayload): Promise<AuthResult> => {
    const nextUser: DemoUser = {
      id: `demo-${Date.now()}`,
      email: email.trim(),
      user_metadata: {
        full_name: fullName.trim(),
        college: college.trim(),
      },
    };
    persistUser(nextUser);
    setAuthModalOpen(false);
    return { ok: true, message: AUTH_MESSAGES.SIGNUP_SUCCESS, needsEmailVerification: false };
  };

  const signInWithGoogle = async (): Promise<AuthResult> => {
    persistUser(DEFAULT_DEMO_USER);
    setAuthModalOpen(false);
    return { ok: true, message: AUTH_MESSAGES.LOGIN_SUCCESS };
  };

  const sendPasswordReset = async (_email: string): Promise<AuthResult> => {
    return { ok: true, message: AUTH_MESSAGES.RESET_SENT };
  };

  const updatePassword = async (_newPassword: string): Promise<AuthResult> => {
    return { ok: true, message: 'Your password has been updated successfully!' };
  };

  const signOut = async (): Promise<AuthResult> => {
    persistUser(null);
    return { ok: true, message: AUTH_MESSAGES.LOGOUT_SUCCESS };
  };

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
