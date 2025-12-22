'use client';

import { AuthState, User, UserPreferences } from '@/types';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

const AUTH_KEY = 'dailytask_auth';
const USERS_KEY = 'dailytask_users';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
  updateProfile: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface StoredUser extends User {
  passwordHash: string;
}

const hashPassword = (password: string): string => {
  // Simple hash for demo - in production use bcrypt or similar
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
};

const getStoredUsers = (): StoredUser[] => {
  if (typeof window === 'undefined') return [];
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

const saveStoredUsers = (users: StoredUser[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const getStoredAuth = (): { userId: string } | null => {
  if (typeof window === 'undefined') return null;
  const auth = localStorage.getItem(AUTH_KEY);
  return auth ? JSON.parse(auth) : null;
};

const saveStoredAuth = (userId: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AUTH_KEY, JSON.stringify({ userId }));
};

const clearStoredAuth = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_KEY);
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    isLoading: true
  });

  // Seed admin user on first load
  useEffect(() => {
    const seedAdminUser = () => {
      const users = getStoredUsers();
      const adminExists = users.some(u => u.email.toLowerCase() === 'admin@dailytask.com');
      
      if (!adminExists) {
        const adminUser: StoredUser = {
          id: uuidv4(),
          email: 'admin@dailytask.com',
          name: 'Admin',
          passwordHash: hashPassword('Admin@123'),
          createdAt: new Date().toISOString(),
          preferences: {
            theme: 'dark',
            notificationsEnabled: true,
            notificationTime: '09:00',
            soundEnabled: true
          }
        };
        saveStoredUsers([...users, adminUser]);
      }
    };
    
    seedAdminUser();
  }, []);

  useEffect(() => {
    // Check for existing session
    const storedAuth = getStoredAuth();
    if (storedAuth) {
      const users = getStoredUsers();
      const user = users.find(u => u.id === storedAuth.userId);
      if (user) {
        const { passwordHash, ...userWithoutPassword } = user;
        setAuthState({
          isAuthenticated: true,
          user: userWithoutPassword,
          isLoading: false
        });
        return;
      }
    }
    setAuthState(prev => ({ ...prev, isLoading: false }));
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const users = getStoredUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      return { success: false, error: 'User not found. Please register first.' };
    }

    if (user.passwordHash !== hashPassword(password)) {
      return { success: false, error: 'Invalid password. Please try again.' };
    }

    const { passwordHash, ...userWithoutPassword } = user;
    saveStoredAuth(user.id);
    setAuthState({
      isAuthenticated: true,
      user: userWithoutPassword,
      isLoading: false
    });

    return { success: true };
  };

  const register = async (email: string, password: string, name: string): Promise<{ success: boolean; error?: string }> => {
    const users = getStoredUsers();
    
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: 'Email already registered. Please login instead.' };
    }

    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    const newUser: StoredUser = {
      id: uuidv4(),
      email: email.toLowerCase(),
      name,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(password),
      preferences: {
        theme: 'dark',
        notificationsEnabled: true,
        notificationTime: '09:00',
        soundEnabled: true
      }
    };

    users.push(newUser);
    saveStoredUsers(users);
    
    const { passwordHash, ...userWithoutPassword } = newUser;
    saveStoredAuth(newUser.id);
    setAuthState({
      isAuthenticated: true,
      user: userWithoutPassword,
      isLoading: false
    });

    return { success: true };
  };

  const logout = () => {
    clearStoredAuth();
    setAuthState({
      isAuthenticated: false,
      user: null,
      isLoading: false
    });
  };

  const updatePreferences = (preferences: Partial<UserPreferences>) => {
    if (!authState.user) return;
    
    const users = getStoredUsers();
    const userIndex = users.findIndex(u => u.id === authState.user?.id);
    
    if (userIndex !== -1) {
      users[userIndex].preferences = {
        ...users[userIndex].preferences,
        ...preferences
      };
      saveStoredUsers(users);
      
      setAuthState(prev => ({
        ...prev,
        user: prev.user ? {
          ...prev.user,
          preferences: {
            ...prev.user.preferences,
            ...preferences
          }
        } : null
      }));
    }
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!authState.user) return;
    
    const users = getStoredUsers();
    const userIndex = users.findIndex(u => u.id === authState.user?.id);
    
    if (userIndex !== -1) {
      users[userIndex] = {
        ...users[userIndex],
        ...updates
      };
      saveStoredUsers(users);
      
      setAuthState(prev => ({
        ...prev,
        user: prev.user ? {
          ...prev.user,
          ...updates
        } : null
      }));
    }
  };

  return (
    <AuthContext.Provider value={{
      ...authState,
      login,
      register,
      logout,
      updatePreferences,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};
