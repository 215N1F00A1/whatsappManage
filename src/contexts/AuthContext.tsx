import { createContext, useContext, useState, ReactNode } from 'react';
import { User } from '../types';
import { DEMO_USERS } from '../data/mockData';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  signup: (email: string, password: string, fullName: string, phoneNumber: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('whatsapp_drive_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = async (email: string, password: string): Promise<boolean> => {
    const demoUser = DEMO_USERS.find(
      u => u.email === email && u.password === password
    );

    if (demoUser) {
      const userData: User = {
        id: Math.random().toString(36).substring(7),
        email: demoUser.email,
        fullName: demoUser.fullName,
        phoneNumber: demoUser.phoneNumber,
        googleDriveConnected: true,
      };
      setUser(userData);
      localStorage.setItem('whatsapp_drive_user', JSON.stringify(userData));
      return true;
    }

    return false;
  };

  const signup = async (
    email: string,
    password: string,
    fullName: string,
    phoneNumber: string
  ): Promise<boolean> => {
    const userData: User = {
      id: Math.random().toString(36).substring(7),
      email,
      fullName,
      phoneNumber,
      googleDriveConnected: false,
    };
    setUser(userData);
    localStorage.setItem('whatsapp_drive_user', JSON.stringify(userData));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('whatsapp_drive_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, signup }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
