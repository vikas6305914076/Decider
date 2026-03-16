import { StyleSheet, Text, View } from 'react-native';

type Props = {
  tone: 'info' | 'success' | 'error';
  message: string;
};

export function ToastBanner({ tone, message }: Props) {
  return (
    <View
      style={[
        styles.container,
        tone === 'success' ? styles.success : tone === 'error' ? styles.error : styles.info,
      ]}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 18,
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  info: {
    backgroundColor: '#101427',
    borderColor: '#2A3055',
  },
  success: {
    backgroundColor: '#14301A',
    borderColor: '#2F6A32',
  },
  error: {
    backgroundColor: '#341420',
    borderColor: '#6B2543',
  },
  text: {
    color: '#F5F7FB',
    fontWeight: '700',
    lineHeight: 20,
  },
});
