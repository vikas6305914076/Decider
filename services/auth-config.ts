import * as Linking from 'expo-linking';

const DEFAULT_AUTH_CALLBACK_PATH = 'auth-callback';

export function getAuthRedirectUrl(path = DEFAULT_AUTH_CALLBACK_PATH) {
  const configured = process.env.EXPO_PUBLIC_AUTH_REDIRECT_URL?.trim();
  const appScheme = process.env.EXPO_PUBLIC_APP_SCHEME?.trim();

  if (configured) {
    return configured;
  }

  if (appScheme) {
    return `${appScheme}://${path}`;
  }

  return Linking.createURL(`/${path}`);
}

export function getAuthSetupStatus() {
  return {
    hasSupabaseUrl: Boolean(process.env.EXPO_PUBLIC_SUPABASE_URL),
    hasSupabaseAnonKey: Boolean(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY),
    hasAppScheme: Boolean(process.env.EXPO_PUBLIC_APP_SCHEME),
    hasCustomRedirectUrl: Boolean(process.env.EXPO_PUBLIC_AUTH_REDIRECT_URL),
    redirectUrl: getAuthRedirectUrl(),
  };
}
