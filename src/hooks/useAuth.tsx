import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, metadata?: any) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      // Clear any previous session to avoid conflicts
      await supabase.auth.signOut();
      
      console.log("Starting Supabase signInWithPassword");
      
      // Ensure email is trimmed and lowercase for consistency
      const cleanEmail = email.trim().toLowerCase();
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      
      if (error) {
        console.error('Sign in error:', error.message);
        console.error('Error details:', error);
        console.error('Error code:', error.status);
        
        // Provide more user-friendly error messages
        let userMessage = error.message;
        if (error.message.includes('Invalid login credentials')) {
          userMessage = 'The email or password you entered is incorrect. Please try again.';
        } else if (error.message.includes('Email not confirmed')) {
          userMessage = 'Please verify your email address before signing in.';
        }
        
        return { error: { ...error, message: userMessage } };
      } else if (data?.user) {
        console.log("Sign in successful, user ID:", data.user.id);
        
        // Force refresh the session
        try {
          console.log("Refreshing session...");
          const refreshResult = await supabase.auth.refreshSession();
          if (refreshResult.error) {
            console.error("Session refresh error:", refreshResult.error);
          }
        } catch (refreshErr) {
          console.error("Session refresh error:", refreshErr);
        }
      } else {
        console.log("Sign in response has no error but no user data");
        return { error: { message: 'No user data returned. Please try again.' } };
      }
      
      return { error: null };
    } catch (err) {
      console.error('Unexpected auth error:', err);
      return { error: { message: 'An unexpected error occurred during sign in. Please try again.' } };
    }
  };

  const signUp = async (email: string, password: string, metadata?: any) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: metadata
      }
    });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const value = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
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