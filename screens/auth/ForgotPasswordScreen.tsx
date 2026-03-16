import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Link } from 'expo-router';

import { AuthButton } from '@/components/auth/AuthButton';
import { AuthField } from '@/components/auth/AuthField';
import { AuthScaffold } from '@/components/auth/AuthScaffold';
import { useAuth } from '@/hooks/useAuth';

export default function ForgotPasswordScreen() {
  const { forgotPassword, showToast } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) {
      showToast('error', 'Email is required.');
      return;
    }

    setLoading(true);
    await forgotPassword(email);
    setLoading(false);
  };

  return (
    <AuthScaffold
      eyebrow="RECOVERY"
      title="Send a password reset email."
      subtitle="The reset link deep links back into this Expo app and opens the password update screen.">
      <AuthField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
      />
      <AuthButton label="Send Reset Email" onPress={handleSubmit} loading={loading} />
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
