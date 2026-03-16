import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { getAuthRedirectUrl } from '@/services/auth-config';
import { supabase } from '@/services/supabase';

export { getAuthRedirectUrl } from '@/services/auth-config';

WebBrowser.maybeCompleteAuthSession();

function logAuth(message: string, payload?: unknown) {
  if (payload !== undefined) {
    console.debug(`[auth] ${message}`, payload);
    return;
  }

  console.debug(`[auth] ${message}`);
}

function parseHashParams(url: string) {
  const fragment = url.split('#')[1] ?? '';
  const params = new URLSearchParams(fragment);
  return Object.fromEntries(params.entries());
}

function parseAllParams(url: string) {
  const parsed = Linking.parse(url);
  const query = parsed.queryParams ?? {};
  const hash = parseHashParams(url);
  return { ...query, ...hash };
}

export async function signInWithPassword(email: string, password: string) {
  logAuth('signInWithPassword:start', { email });
  const result = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  logAuth('signInWithPassword:done', { hasSession: !!result.data.session, error: result.error?.message });
  return result;
}

export async function signUpWithPassword(email: string, password: string) {
  const emailRedirectTo = getAuthRedirectUrl();
  logAuth('signUpWithPassword:start', { email, emailRedirectTo });
  const result = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo,
    },
  });
  logAuth('signUpWithPassword:done', {
    hasSession: !!result.data.session,
    userId: result.data.user?.id,
    error: result.error?.message,
  });
  return result;
}

export async function sendPasswordResetEmail(email: string) {
  const redirectTo = getAuthRedirectUrl();
  logAuth('sendPasswordResetEmail:start', { email, redirectTo });
  const result = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  });
  logAuth('sendPasswordResetEmail:done', { error: result.error?.message });
  return result;
}

export async function sendEmailOtp(email: string) {
  const emailRedirectTo = getAuthRedirectUrl();
  logAuth('sendEmailOtp:start', { email, emailRedirectTo });
  const result = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: {
      emailRedirectTo,
      shouldCreateUser: true,
    },
  });
  logAuth('sendEmailOtp:done', { error: result.error?.message });
  return result;
}

export async function verifyEmailOtp(email: string, token: string) {
  logAuth('verifyEmailOtp:start', { email });
  const result = await supabase.auth.verifyOtp({
    email: email.trim(),
    token: token.trim(),
    type: 'email',
  });
  logAuth('verifyEmailOtp:done', { hasSession: !!result.data.session, error: result.error?.message });
  return result;
}

export async function signInWithGoogle() {
  const redirectTo = getAuthRedirectUrl();
  logAuth('signInWithGoogle:start', { redirectTo });
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });

  if (error) {
    logAuth('signInWithGoogle:error', { error: error.message });
    throw error;
  }

  if (!data?.url) {
    throw new Error('Supabase did not return an OAuth URL for Google login.');
  }

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  logAuth('signInWithGoogle:browserResult', result);
  return result.type === 'success' ? result.url : null;
}

export async function applyAuthCallbackUrl(url: string) {
  const params = parseAllParams(url);
  logAuth('applyAuthCallbackUrl:received', params);

  const errorDescription = typeof params.error_description === 'string' ? params.error_description : null;
  if (errorDescription) {
    throw new Error(decodeURIComponent(errorDescription.replace(/\+/g, ' ')));
  }

  const accessToken = typeof params.access_token === 'string' ? params.access_token : null;
  const refreshToken = typeof params.refresh_token === 'string' ? params.refresh_token : null;
  if (accessToken && refreshToken) {
    const result = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    if (result.error) {
      throw result.error;
    }

    return { flow: 'oauth' as const };
  }

  const tokenHash = typeof params.token_hash === 'string' ? params.token_hash : null;
  const type = typeof params.type === 'string' ? params.type : null;
  if (tokenHash && type) {
    const result = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as 'signup' | 'magiclink' | 'recovery' | 'invite' | 'email_change' | 'email',
    });

    if (result.error) {
      throw result.error;
    }

    return { flow: type };
  }

  const code = typeof params.code === 'string' ? params.code : null;
  if (code) {
    const result = await supabase.auth.exchangeCodeForSession(code);
    if (result.error) {
      throw result.error;
    }

    return { flow: 'pkce' as const };
  }

  return { flow: 'unknown' as const };
}

export async function updatePassword(password: string) {
  logAuth('updatePassword:start');
  const result = await supabase.auth.updateUser({ password });
  logAuth('updatePassword:done', { error: result.error?.message });
  return result;
}

export async function signOutUser() {
  logAuth('signOut:start');
  const result = await supabase.auth.signOut();
  logAuth('signOut:done', { error: result.error?.message });
  return result;
}
