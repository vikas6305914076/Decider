import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Link } from 'expo-router';

import { AuthButton } from '@/components/auth/AuthButton';
import { AuthField } from '@/components/auth/AuthField';
import { AuthScaffold } from '@/components/auth/AuthScaffold';
import { useAuth } from '@/hooks/useAuth';

export default function SignupScreen() {
  const { showToast, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) {
      showToast('error', 'Email is required.');
      return;
    }

    if (password.length < 8) {
      showToast('error', 'Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      showToast('error', 'Passwords do not match.');
      return;
    }

    setLoading(true);
    await signUp(email, password);
    setLoading(false);
  };

  return (
    <AuthScaffold
      eyebrow="CREATE ACCOUNT"
      title="Build your account with verified email."
      subtitle="Supabase email confirmation is enabled. After signup, the callback link returns to this app.">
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
        placeholder="At least 8 characters"
        secureTextEntry
      />
      <AuthField
        label="Confirm password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Repeat your password"
        secureTextEntry
      />
      <AuthButton label="Create Account" onPress={handleSubmit} loading={loading} />
      <Link href={'/(auth)/login' as never} asChild>
        <Pressable>
          <Text style={styles.linkText}>Back to sign in</Text>
        </Pressable>
      </Link>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  linkText: {
    color: '#F9A8D4',
    fontWeight: '700',
    textAlign: 'center',
  },
});
