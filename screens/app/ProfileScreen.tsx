import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useAuth } from '@/hooks/useAuth';
import { getAuthSetupStatus } from '@/services/auth-config';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const authSetup = getAuthSetupStatus();

  return (
    <LinearGradient colors={['#090B19', '#120F27', '#1B0F24']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.email?.slice(0, 2).toUpperCase() ?? 'TD'}</Text>
          </View>
          <View style={styles.heroText}>
            <Text style={styles.handle}>{user?.email ?? 'Guest viewer'}</Text>
            <Text style={styles.bio}>
              Global auth state is managed by AuthProvider and persisted by Supabase with AsyncStorage.
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Session diagnostics</Text>
          <Text style={styles.statLine}>User ID: {user?.id ?? 'none'}</Text>
          <Text style={styles.statLine}>Email confirmed: {user?.email_confirmed_at ? 'yes' : 'pending'}</Text>
          <Text style={styles.statLine}>Provider-aware flows: password, OTP, recovery, Google OAuth</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Auth config</Text>
          <Text style={styles.statLine}>Supabase URL configured: {authSetup.hasSupabaseUrl ? 'yes' : 'no'}</Text>
          <Text style={styles.statLine}>Anon key configured: {authSetup.hasSupabaseAnonKey ? 'yes' : 'no'}</Text>
          <Text style={styles.statLine}>Custom redirect configured: {authSetup.hasCustomRedirectUrl ? 'yes' : 'no'}</Text>
          <Text style={styles.redirectLabel}>Redirect URL</Text>
          <Text style={styles.redirectValue}>{authSetup.redirectUrl}</Text>
        </View>

        <Pressable style={styles.signOutButton} onPress={signOut}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 16, paddingTop: 44, paddingBottom: 120 },
  hero: {
    backgroundColor: 'rgba(16,20,39,0.9)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#2A1F47',
    padding: 20,
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: '#A3FF12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#091103', fontSize: 24, fontWeight: '900' },
  heroText: { flex: 1, gap: 6 },
  handle: { color: '#F5F7FB', fontSize: 24, fontWeight: '900' },
  bio: { color: '#B0B7C9', lineHeight: 21 },
  card: {
    backgroundColor: 'rgba(16,20,39,0.96)',
    borderWidth: 1,
    borderColor: '#222948',
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  sectionTitle: { color: '#F5F7FB', fontSize: 18, fontWeight: '800' },
  statLine: { color: '#CBD5E1', fontSize: 15, lineHeight: 22 },
  redirectLabel: { color: '#A3FF12', fontSize: 13, fontWeight: '800', marginTop: 4 },
  redirectValue: { color: '#F5F7FB', fontSize: 13, lineHeight: 20 },
  signOutButton: {
    borderRadius: 18,
    backgroundColor: '#24173E',
    borderWidth: 1,
    borderColor: '#52317E',
    paddingVertical: 16,
    alignItems: 'center',
  },
  signOutText: { color: '#F5F7FB', fontWeight: '800' },
});
