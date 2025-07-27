import React, { createContext, useContext, useEffect, useState } from 'react';
import { authAPI, User, getStoredToken, setStoredTokens, clearStoredTokens } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Mock user for bypass mode
  const mockUser: User = {
    id: 'mock-user-id',
    email: 'demo@example.com',
    full_name: 'Demo User',
    company: 'Demo Company',
    role: 'User',
    department: 'General',
    timezone: 'UTC',
    is_active: true,
    is_verified: true,
    created_at: new Date().toISOString(),
    subscription_plan: 'free',
    preferences: {}
  };

  const [user, setUser] = useState<User | null>(mockUser);
  const [isLoading, setIsLoading] = useState(false); // No loading needed in bypass mode

  const refreshAuth = async () => {
    // Bypass: Always set mock user
    setUser(mockUser);
    setIsLoading(false);
  };

  const login = async (email: string, password: string) => {
    // Bypass: Accept any credentials and set mock user
    setUser(mockUser);
  };

  const logout = () => {
    // Bypass: Keep user logged in, but can still clear if needed
    setUser(null);
  };

  useEffect(() => {
    // Bypass: Immediately set mock user and create a mock token
    setUser(mockUser);
    setIsLoading(false);
    
    // Set a mock token for API calls if none exists
    const existingToken = getStoredToken();
    if (!existingToken) {
      // Create a mock JWT-like token for development
      const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJtb2NrLXVzZXItaWQiLCJlbWFpbCI6ImRlbW9AZXhhbXBsZS5jb20iLCJleHAiOjk5OTk5OTk5OTl9.mock-signature';
      setStoredTokens(mockToken, 'mock-refresh-token');
    }
  }, []);

  const value = {
    user,
    isLoading,
    isAuthenticated: true, // Always authenticated in bypass mode
    login,
    logout,
    refreshAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};