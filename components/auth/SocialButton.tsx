import { Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  label: string;
  onPress: () => void;
};

export function SocialButton({ label, onPress }: Props) {
  return (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2A3055',
    backgroundColor: '#0A1021',
    paddingVertical: 16,
    alignItems: 'center',
  },
  text: {
    color: '#F5F7FB',
    fontSize: 16,
    fontWeight: '800',
  },
});
