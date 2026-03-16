import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';

import { AuthButton } from '@/components/auth/AuthButton';
import { AuthField } from '@/components/auth/AuthField';
import { AuthScaffold } from '@/components/auth/AuthScaffold';
import { SocialButton } from '@/components/auth/SocialButton';
import { useAuth } from '@/hooks/useAuth';

export default function LoginScreen() {
  const { showToast, signIn, signInGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      showToast('error', 'Email and password are required.');
      return;
    }

    setLoading(true);
    await signIn(email, password);
    setLoading(false);
  };

  const handleGoogle = async () => {
    setLoading(true);
    await signInGoogle();
    setLoading(false);
  };

  return (
    <AuthScaffold
      eyebrow="WELCOME BACK"
      title="Sign in to your live vote network."
      subtitle="Password login, Google OAuth, and OTP are all wired into the same Supabase auth session.">
      <AuthField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
      />
      <AuthField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Your password"
        secureTextEntry
      />
      <AuthButton label="Sign In" onPress={handleSubmit} loading={loading} />
      <SocialButton label="Continue with Google" onPress={handleGoogle} />
      <View style={styles.links}>
        <Link href={'/(auth)/signup' as never} asChild>
          <Pressable>
            <Text style={styles.linkText}>Create account</Text>
          </Pressable>
        </Link>
        <Link href={'/(auth)/forgot-password' as never} asChild>
          <Pressable>
            <Text style={styles.linkText}>Forgot password?</Text>
          </Pressable>
        </Link>
        <Link href={'/(auth)/otp' as never} asChild>
          <Pressable>
            <Text style={styles.linkText}>Use OTP instead</Text>
          </Pressable>
        </Link>
      </View>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  links: {
    gap: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  linkText: {
    color: '#F9A8D4',
    fontWeight: '700',
  },
});
