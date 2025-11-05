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

  useEffect(() => {
    // Listen for auth changes
    const unsubscribe = pb.authStore.onChange((token, model) => {
      setUser(model);
    });

    // Check initial auth state
    if (pb.authStore.isValid) {
      // Verify token is still valid
      pb.collection('users').authRefresh().catch(() => {
        pb.authStore.clear();
        setUser(null);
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
  };

  const value = {
    user,
    isAuthenticated: pb.authStore.isValid,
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
