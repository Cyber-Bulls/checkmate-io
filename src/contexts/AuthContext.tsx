import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import pb from '@/lib/pocketbase';
import type { RecordModel } from 'pocketbase';

interface AuthContextType {
  user: RecordModel | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<RecordModel | null>(pb.authStore.model);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemoUser, setIsDemoUser] = useState(false);

  useEffect(() => {
    // Check for demo user in localStorage
    const storedAuth = localStorage.getItem('pb_auth');
    if (storedAuth) {
      try {
        const authData = JSON.parse(storedAuth);
        if (authData.model?.email === 'demo@demo.com') {
          setIsDemoUser(true);
          setUser(authData.model);
          setIsLoading(false);
          return;
        }
      } catch (error) {
        console.error('Failed to parse stored auth:', error);
      }
    }

    // Listen for auth changes
    const unsubscribe = pb.authStore.onChange((token, model) => {
      setUser(model);
      setIsDemoUser(model?.email === 'demo@demo.com');
    });

    // Check initial auth state
    if (pb.authStore.isValid) {
      // Verify token is still valid
      pb.collection('users').authRefresh().catch(() => {
        pb.authStore.clear();
        setUser(null);
        setIsDemoUser(false);
      }).finally(() => {
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }

    return () => {
      unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    // Handle demo login
    if (email === 'demo@demo.com' && password === 'demo@123') {
      const demoUser = {
        id: 'demo-user-id',
        collectionId: 'demo-collection',
        collectionName: 'users',
        email: 'demo@demo.com',
        name: 'Demo User',
        created: new Date().toISOString(),
        updated: new Date().toISOString(),
      } as RecordModel;
      
      // Create a fake token and store it
      const demoAuth = {
        token: 'demo-token-' + Date.now(),
        model: demoUser,
      };
      
      pb.authStore.save(demoAuth.token, demoAuth.model);
      setUser(demoUser);
      setIsDemoUser(true);
      return;
    }

    const authData = await pb.collection('users').authWithPassword(email, password);
    setUser(authData.record);
  };

  const signup = async (email: string, password: string, name: string) => {
    // Create the user account
    await pb.collection('users').create({
      email,
      password,
      passwordConfirm: password,
      name,
    });

    // Auto-login after signup
    await login(email, password);
  };

  const logout = () => {
    pb.authStore.clear();
    setUser(null);
    setIsDemoUser(false);
  };

  const value = {
    user,
    isAuthenticated: isDemoUser || pb.authStore.isValid,
    isLoading,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
