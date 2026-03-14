import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { UserProfile, Company } from '../types/contract';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userProfile: UserProfile | null;
  company: Company | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signUpWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshCompany: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!error && data) {
      setUserProfile(data);
    }
  };

  const fetchCompany = async (userId: string) => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (!error && data) {
      setCompany(data);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchUserProfile(user.id);
    }
  };

  const refreshCompany = async () => {
    if (user) {
      await fetchCompany(user.id);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      (async () => {
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          // For OAuth users, ensure profile exists
          await ensureUserProfile(session.user);
          await fetchUserProfile(session.user.id);
          await fetchCompany(session.user.id);
        }

        setLoading(false);
      })();
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          // For OAuth users, ensure profile exists
          await ensureUserProfile(session.user);
          await fetchUserProfile(session.user.id);
          await fetchCompany(session.user.id);
        } else {
          setUserProfile(null);
          setCompany(null);
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const ensureUserProfile = async (user: User) => {
    try {
      // Check if profile exists
      const { data: existingProfile } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('id', user.id)
        .maybeSingle();

      // If no profile exists, create one (especially important for OAuth users)
      if (!existingProfile) {
        const { error } = await (supabase as any)
          .from('user_profiles')
          .insert({
            id: user.id,
            subscription_tier: 'free',
            contracts_this_month: 0,
            billing_period_start: new Date().toISOString()
          });

        if (error) {
          console.error('Error creating user profile for OAuth user:', error);
        }
      }
    } catch (err) {
      console.error('Error ensuring user profile:', err);
    }
  };

  const signUp = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin,
        }
      });

      if (error) {
        console.error('Supabase signup error:', error);
        throw error;
      }

      if (data?.user && data.session === null) {
        throw new Error('Please check your email to confirm your account before signing in.');
      }

      // If user was created and we have a session, ensure profile exists
      if (data?.user && data.session) {
        // Wait a moment for the trigger to create the profile
        await new Promise(resolve => setTimeout(resolve, 500));

        // Check if profile was created, if not create it manually
        const { data: profile, error: profileError } = await supabase
          .from('user_profiles')
          .select('id')
          .eq('id', data.user.id)
          .maybeSingle();

        if (!profile && !profileError) {
          // Profile doesn't exist, create it manually as fallback
          const { error: insertError } = await (supabase as any)
            .from('user_profiles')
            .insert({
              id: data.user.id,
              subscription_tier: 'free',
              contracts_this_month: 0,
              billing_period_start: new Date().toISOString()
            });

          if (insertError) {
            console.error('Error creating user profile:', insertError);
          }
        }
      }
    } catch (err: any) {
      console.error('SignUp catch error:', err);
      if (err.message?.includes('fetch') || err.name === 'TypeError') {
        throw new Error('Failed to fetch - Cannot connect to authentication server. Please check your internet connection.');
      }
      throw err;
    }
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    setUserProfile(null);
    setCompany(null);
  };

  const signInWithGoogle = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        }
      });

      if (error) throw error;
    } catch (err: any) {
      console.error('Google sign in error:', err);
      throw err;
    }
  };

  const signUpWithGoogle = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        }
      });

      if (error) throw error;
    } catch (err: any) {
      console.error('Google sign up error:', err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      userProfile,
      company,
      loading,
      signUp,
      signIn,
      signInWithGoogle,
      signUpWithGoogle,
      signOut,
      refreshProfile,
      refreshCompany,
    }}>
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
