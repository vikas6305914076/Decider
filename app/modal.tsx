import { StatusBar } from 'expo-status-bar';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function ModalScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>MVP Snapshot</Text>
      <Text style={styles.copy}>This Expo prototype now tracks the PRD at the feature-shell level.</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Included</Text>
        <Text style={styles.item}>PulseFeed-style live poll cards</Text>
        <Text style={styles.item}>60-second countdown treatment</Text>
        <Text style={styles.item}>Poll creator surface with topic tags and audience toggle</Text>
        <Text style={styles.item}>Profile stats, streaks, badges, leaderboard concepts</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Still backend work</Text>
        <Text style={styles.item}>Auth flow</Text>
        <Text style={styles.item}>Realtime vote sync</Text>
        <Text style={styles.item}>Push notifications and follow graph</Text>
        <Text style={styles.item}>Server-side vote integrity rules</Text>
      </View>

      <StatusBar style={Platform.OS === 'ios' ? 'light' : 'auto'} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#070B18',
    padding: 24,
    gap: 16,
  },
  title: {
    color: '#F5F7FB',
    fontSize: 28,
    fontWeight: '900',
  },
  copy: { color: '#A7B0C1', lineHeight: 22 },
  card: {
    backgroundColor: '#101427',
    borderWidth: 1,
    borderColor: '#222948',
    borderRadius: 22,
    padding: 18,
    gap: 10,
  },
  cardTitle: { color: '#A3FF12', fontSize: 16, fontWeight: '800' },
  item: { color: '#D2D9E6', lineHeight: 21 },
});
