import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Link } from 'expo-router';

import { AuthButton } from '@/components/auth/AuthButton';
import { AuthField } from '@/components/auth/AuthField';
import { AuthScaffold } from '@/components/auth/AuthScaffold';
import { useAuth } from '@/hooks/useAuth';

export default function OtpLoginScreen() {
  const { sendOtp, showToast, verifyOtpCode } = useAuth();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const handleSend = async () => {
    if (!email.trim()) {
      showToast('error', 'Email is required.');
      return;
    }

    setSending(true);
    await sendOtp(email);
    setSending(false);
  };

  const handleVerify = async () => {
    if (!email.trim() || !token.trim()) {
      showToast('error', 'Email and OTP code are required.');
      return;
    }

    setVerifying(true);
    await verifyOtpCode(email, token);
    setVerifying(false);
  };

  return (
    <AuthScaffold
      eyebrow="OTP ACCESS"
      title="Use email OTP or magic link."
      subtitle="Supabase can email a magic link and also verify a manual one-time code.">
      <AuthField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
      />
      <AuthButton label="Send OTP / Magic Link" onPress={handleSend} loading={sending} />
      <AuthField
        label="OTP code"
        value={token}
        onChangeText={setToken}
        placeholder="123456"
        keyboardType="number-pad"
      />
      <AuthButton
        label="Verify OTP"
        onPress={handleVerify}
        loading={verifying}
        variant="secondary"
      />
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
