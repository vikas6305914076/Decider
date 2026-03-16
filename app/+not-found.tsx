import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Lost Signal' }} />
      <View style={styles.container}>
        <Text style={styles.title}>This route fell out of the feed.</Text>

        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Jump back into PulseFeed</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B18',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    color: '#F5F7FB',
    fontSize: 22,
    fontWeight: '900',
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
  linkText: {
    fontSize: 14,
    color: '#A3FF12',
    fontWeight: '800',
  },
});
