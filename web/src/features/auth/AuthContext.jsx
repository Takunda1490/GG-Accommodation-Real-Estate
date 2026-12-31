/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../../shared/lib/supabase';

// --- React context for authentication state ---
const AuthContext = createContext(undefined);

// --- Provider component: manages Supabase auth session, user, role, and sign-in/out ---
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch existing session on mount
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });

    // Listen for auth state changes (sign-in, sign-out, token refresh, etc.)
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    // Cleanup listener on unmount
    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  // Derive user role from app_metadata (set by custom access token hook) or user_metadata (set at registration)
  const role =
    user?.app_metadata?.app_role ??
    session?.user?.app_metadata?.app_role ??
    user?.user_metadata?.role ??
    session?.user?.user_metadata?.role ??
    null;

  // --- Sign in with OAuth provider (Google, GitHub, etc.) ---
  const signIn = async (provider) => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) throw error;
  };

  // --- Sign in with email + password ---
  // Returns the Supabase auth response so callers can inspect the user (e.g. role)
  // and decide where to redirect after sign-in.
  const signInEmail = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  // --- Sign out the current user ---
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ user, session, role, loading, signIn, signInEmail, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

// --- Hook to consume auth context (throws if used outside AuthProvider) ---
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
