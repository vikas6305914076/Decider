import { StyleSheet, Text, View } from 'react-native';

export default function AuthCallbackScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Completing authentication...</Text>
      <Text style={styles.subtitle}>If the redirect is valid, the app will move automatically.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050816',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  title: {
    color: '#F5F7FB',
    fontSize: 24,
    fontWeight: '900',
  },
  subtitle: {
    color: '#A7B0C1',
    textAlign: 'center',
    lineHeight: 22,
  },
});
