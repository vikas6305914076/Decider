import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Link, useRouter } from 'expo-router';

import { AuthButton } from '@/components/auth/AuthButton';
import { AuthField } from '@/components/auth/AuthField';
import { AuthScaffold } from '@/components/auth/AuthScaffold';
import { useAuth } from '@/hooks/useAuth';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { showToast, updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (password.length < 8) {
      showToast('error', 'Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      showToast('error', 'Passwords do not match.');
      return;
    }

    setLoading(true);
    const success = await updatePassword(password);
    setLoading(false);
    if (success) {
      router.replace('/(tabs)');
    }
  };

  return (
    <AuthScaffold
      eyebrow="NEW PASSWORD"
      title="Finish the recovery flow."
      subtitle="This screen is opened after a verified recovery link or token_hash callback.">
      <AuthField
        label="New password"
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
      <AuthButton label="Update Password" onPress={handleSubmit} loading={loading} />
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
