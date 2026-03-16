import { createContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as Linking from 'expo-linking';
import type { Session, User } from '@supabase/supabase-js';
import { usePathname, useRouter, useSegments } from 'expo-router';

import {
  applyAuthCallbackUrl,
  getAuthRedirectUrl,
  sendEmailOtp,
  sendPasswordResetEmail,
  signInWithGoogle,
  signInWithPassword,
  signOutUser,
  signUpWithPassword,
  updatePassword,
  verifyEmailOtp,
} from '@/services/auth-service';
import { assertSupabaseConfigured, supabase, supabaseConfigError } from '@/services/supabase';
import { LoadingScreen } from '@/components/ui/LoadingScreen';

type ToastTone = 'info' | 'success' | 'error';

type ToastState = {
  tone: ToastTone;
  message: string;
} | null;

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  initialized: boolean;
  toast: ToastState;
  clearToast: () => void;
  showToast: (tone: ToastTone, message: string) => void;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (email: string, password: string) => Promise<boolean>;
  forgotPassword: (email: string) => Promise<boolean>;
  sendOtp: (email: string) => Promise<boolean>;
  verifyOtpCode: (email: string, token: string) => Promise<boolean>;
  signInGoogle: () => Promise<boolean>;
  updatePassword: (password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  authRedirectUrl: string;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

function logAuth(message: string, payload?: unknown) {
  if (payload !== undefined) {
    console.debug(`[auth-context] ${message}`, payload);
    return;
  }

  console.debug(`[auth-context] ${message}`);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments();
  const [session, setSession] = useState<Session | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [handlingAuthCallback, setHandlingAuthCallback] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const authRedirectUrl = getAuthRedirectUrl();

  const showToast = (tone: ToastTone, message: string) => {
    setToast({ tone, message });
  };

  const clearToast = () => {
    setToast(null);
  };

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = setTimeout(() => {
      setToast(null);
    }, 3200);

    return () => {
      clearTimeout(timer);
    };
  }, [toast]);

  useEffect(() => {
    let active = true;

    if (supabaseConfigError) {
      showToast('error', supabaseConfigError);
      setInitialized(true);
      return;
    }

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          logAuth('getSession:error', error.message);
          showToast('error', error.message);
        }

        if (active) {
          setSession(data.session);
          setInitialized(true);
        }
      })
      .catch((error) => {
        logAuth('getSession:catch', error);
        if (active) {
          setInitialized(true);
        }
      });

    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      logAuth('onAuthStateChange', { event, hasSession: !!nextSession });
      setSession(nextSession);
      setInitialized(true);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    async function handleUrl(url: string) {
      logAuth('deepLink:received', url);
      setHandlingAuthCallback(true);
      try {
        const result = await applyAuthCallbackUrl(url);
        if (result.flow === 'recovery') {
          showToast('success', 'Recovery session verified. Set your new password.');
          router.replace('/(auth)/reset-password' as never);
          return;
        }

        if (
          result.flow === 'email' ||
          result.flow === 'signup' ||
          result.flow === 'magiclink' ||
          result.flow === 'oauth' ||
          result.flow === 'pkce'
        ) {
          showToast('success', 'Authentication confirmed.');
          router.replace('/(tabs)');
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Authentication callback failed.';
        showToast('error', message);
        router.replace('/(auth)/login' as never);
      } finally {
        setHandlingAuthCallback(false);
      }
    }

    Linking.getInitialURL().then((url) => {
      if (url) {
        handleUrl(url);
      }
    });

    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleUrl(url);
    });

    return () => {
      subscription.remove();
    };
  }, [router]);

  useEffect(() => {
    if (!initialized || handlingAuthCallback) {
      return;
    }

    const firstSegment = String(segments[0] ?? '');
    const leafRoute = String(segments[segments.length - 1] ?? '');
    const inAuthGroup = firstSegment === '(auth)';
    const isResetRoute = leafRoute === 'reset-password';
    const isCallbackRoute = pathname === '/auth-callback';

    if (!session && !inAuthGroup && !isCallbackRoute) {
      router.replace('/(auth)/login' as never);
      return;
    }

    if (session && inAuthGroup && !isResetRoute) {
      router.replace('/(tabs)' as never);
    }
  }, [handlingAuthCallback, initialized, pathname, router, segments, session]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      initialized,
      toast,
      clearToast,
      showToast,
      authRedirectUrl,
      signIn: async (email: string, password: string) => {
        assertSupabaseConfigured();
        const { error } = await signInWithPassword(email, password);
        if (error) {
          showToast('error', error.message);
          return false;
        }

        showToast('success', 'Signed in successfully.');
        router.replace('/(tabs)' as never);
        return true;
      },
      signUp: async (email: string, password: string) => {
        assertSupabaseConfigured();
        const { data, error } = await signUpWithPassword(email, password);
        if (error) {
          showToast('error', error.message);
          return false;
        }

        if (!data.session) {
          showToast('info', 'Check your email to confirm your account before signing in.');
        } else {
          showToast('success', 'Account created and signed in.');
          router.replace('/(tabs)' as never);
        }

        return true;
      },
      forgotPassword: async (email: string) => {
        assertSupabaseConfigured();
        const { error } = await sendPasswordResetEmail(email);
        if (error) {
          showToast('error', error.message);
          return false;
        }

        showToast('success', 'Password reset email sent.');
        return true;
      },
      sendOtp: async (email: string) => {
        assertSupabaseConfigured();
        const { error } = await sendEmailOtp(email);
        if (error) {
          showToast('error', error.message);
          return false;
        }

        showToast('success', 'OTP or magic link sent to your email.');
        return true;
      },
      verifyOtpCode: async (email: string, token: string) => {
        assertSupabaseConfigured();
        const { error } = await verifyEmailOtp(email, token);
        if (error) {
          showToast('error', error.message);
          return false;
        }

        showToast('success', 'OTP verified.');
        router.replace('/(tabs)' as never);
        return true;
      },
      signInGoogle: async () => {
        try {
          assertSupabaseConfigured();
          const callbackUrl = await signInWithGoogle();
          if (!callbackUrl) {
            showToast('info', 'Google sign-in was canceled.');
            return false;
          }
          const result = await applyAuthCallbackUrl(callbackUrl);
          logAuth('google:callbackResult', result);
          showToast('success', 'Google authentication completed.');
          router.replace('/(tabs)' as never);
          return true;
        } catch (error) {
          showToast('error', error instanceof Error ? error.message : 'Google sign-in failed.');
          return false;
        }
      },
      updatePassword: async (password: string) => {
        assertSupabaseConfigured();
        const { error } = await updatePassword(password);
        if (error) {
          showToast('error', error.message);
          return false;
        }

        showToast('success', 'Password updated successfully.');
        return true;
      },
      signOut: async () => {
        assertSupabaseConfigured();
        const { error } = await signOutUser();
        if (error) {
          showToast('error', error.message);
          return;
        }

        showToast('success', 'Signed out.');
        router.replace('/(auth)/login' as never);
      },
    }),
    [authRedirectUrl, router, session, toast]
  );

  if (!initialized) {
    return <LoadingScreen />;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
