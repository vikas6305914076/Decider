import 'react-native-url-polyfill/auto';
import { decode, encode } from 'base-64';
import { Buffer } from 'buffer';

if (!(globalThis as { Buffer?: typeof Buffer }).Buffer) {
  (globalThis as { Buffer?: typeof Buffer }).Buffer = Buffer;
}

if (!(globalThis as { atob?: (input: string) => string }).atob) {
  (globalThis as { atob?: (input: string) => string }).atob = decode;
}

if (!(globalThis as { btoa?: (input: string) => string }).btoa) {
  (globalThis as { btoa?: (input: string) => string }).btoa = encode;
}

import { ThemeProvider, type Theme } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { AuthProvider } from '@/auth/AuthProvider';
import { useColorScheme } from '@/components/useColorScheme';
import { GlobalErrorBoundary } from '@/components/debug/GlobalErrorBoundary';
import { ToastBanner } from '@/components/ui/ToastBanner';
import { useAuth } from '@/hooks/useAuth';
import Colors from '@/constants/Colors';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <GlobalErrorBoundary>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </GlobalErrorBoundary>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { toast } = useAuth();
  const scheme = colorScheme === 'light' ? 'light' : 'dark';
  const navTheme: Theme = {
    dark: scheme === 'dark',
    colors: {
      primary: Colors[scheme].tint,
      background: Colors[scheme].background,
      card: Colors[scheme].card,
      text: Colors[scheme].text,
      border: Colors.brand.line,
      notification: Colors.brand.pink,
    },
    fonts: {
      regular: { fontFamily: 'System', fontWeight: '400' },
      medium: { fontFamily: 'System', fontWeight: '500' },
      bold: { fontFamily: 'System', fontWeight: '700' },
      heavy: { fontFamily: 'System', fontWeight: '800' },
    },
  };

  return (
    <ThemeProvider value={navTheme}>
      <>
        {toast ? <ToastBanner tone={toast.tone} message={toast.message} /> : null}
        <Stack>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="auth-callback" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        </Stack>
      </>
    </ThemeProvider>
  );
}
