import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '../types';
import { api } from '../services/api';

export interface PendingAction {
  type: 'BOOK' | 'WISHLIST' | 'MESSAGE' | 'HOST' | 'TRIP' | 'PROFILE' | 'CUSTOM';
  payload?: any;
  onResume?: () => void;
  message?: string;
}

export interface AuthResult {
  success: boolean;
  error?: string;
  user?: User;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isHostMode: boolean;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'signup' | 'forgot';
  authMessage: string | null;
  pendingAction: PendingAction | null;
  openAuthModal: (mode?: 'login' | 'signup' | 'forgot', message?: string) => void;
  closeAuthModal: () => void;
  setPendingAction: (action: PendingAction | null) => void;
  requireAuth: (options?: { type?: PendingAction['type']; payload?: any; onResume?: () => void; message?: string }) => boolean;
  toggleHostMode: () => void;
  login: (email: string, password?: string) => Promise<AuthResult>;
  signup: (name: string, email: string, phone: string, password?: string, confirmPassword?: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isHostMode, setIsHostMode] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [pendingAction, setPendingActionState] = useState<PendingAction | null>(null);

  useEffect(() => {
    async function loadUser() {
      try {
        const token = api.getToken();
        if (token) {
          const data = await api.getCurrentUser();
          if (data.success && data.user) {
            setUser(data.user);
          } else {
            api.clearToken();
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Failed to load user', err);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, []);

  const openAuthModal = (mode: 'login' | 'signup' | 'forgot' = 'login', message?: string) => {
    setAuthModalMode(mode);
    setAuthMessage(message || null);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthMessage(null);
  };

  const setPendingAction = useCallback((action: PendingAction | null) => {
    setPendingActionState(action);
  }, []);

  const requireAuth = useCallback(
    (options?: { type?: PendingAction['type']; payload?: any; onResume?: () => void; message?: string }): boolean => {
      if (user) {
        return true;
      }
      if (options) {
        setPendingActionState({
          type: options.type || 'CUSTOM',
          payload: options.payload,
          onResume: options.onResume,
          message: options.message
        });
      }
      openAuthModal('login', options?.message || 'Please log in to continue');
      return false;
    },
    [user]
  );

  const toggleHostMode = () => {
    setIsHostMode(prev => !prev);
  };

  const executePendingAction = (currentPending: PendingAction | null) => {
    if (currentPending?.onResume) {
      try {
        currentPending.onResume();
      } catch (err) {
        console.error('Error resuming pending action:', err);
      }
    }
    setPendingActionState(null);
  };

  const login = async (email: string, password?: string): Promise<AuthResult> => {
    try {
      const data = await api.login(email, password);
      if (data.success && data.user) {
        setUser(data.user);
        closeAuthModal();
        // Resume action if pending
        const act = pendingAction;
        setTimeout(() => executePendingAction(act), 50);
        return { success: true, user: data.user };
      }
      return { 
        success: false, 
        error: data.error || data.message || 'Login failed. Please check your email and password.' 
      };
    } catch (err: any) {
      console.error(err);
      return { 
        success: false, 
        error: err.message || 'An unexpected error occurred during login.' 
      };
    }
  };

  const signup = async (name: string, email: string, phone: string, password?: string, confirmPassword?: string): Promise<AuthResult> => {
    try {
      const data = await api.signup(name, email, phone, password, confirmPassword);
      if (data.success && data.user) {
        setUser(data.user);
        closeAuthModal();
        // Resume action if pending
        const act = pendingAction;
        setTimeout(() => executePendingAction(act), 50);
        return { success: true, user: data.user };
      }
      return { 
        success: false, 
        error: data.error || data.message || 'Registration failed. Please check your details.' 
      };
    } catch (err: any) {
      console.error(err);
      return { 
        success: false, 
        error: err.message || 'An unexpected error occurred during registration.' 
      };
    }
  };

  const logout = async () => {
    try {
      await api.logout();
      setUser(null);
      setIsHostMode(false);
      setPendingActionState(null);
    } catch (err) {
      console.error(err);
    }
  };

  const updateProfile = async (data: Partial<User>): Promise<boolean> => {
    try {
      const res = await api.updateProfile(data);
      if (res.success && res.user) {
        setUser(res.user);
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isHostMode,
        isAuthModalOpen,
        authModalMode,
        authMessage,
        pendingAction,
        openAuthModal,
        closeAuthModal,
        setPendingAction,
        requireAuth,
        toggleHostMode,
        login,
        signup,
        logout,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
