import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
};

export function AuthButton({ label, onPress, loading, variant = 'primary' }: Props) {
  return (
    <Pressable
      style={[
        styles.button,
        variant === 'secondary' ? styles.secondary : styles.primary,
        loading ? styles.disabled : null,
      ]}
      onPress={onPress}
      disabled={loading}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#091103' : '#F5F7FB'} />
      ) : (
        <Text
          style={[
            styles.text,
            variant === 'secondary' ? styles.secondaryText : styles.primaryText,
          ]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primary: {
    backgroundColor: '#A3FF12',
  },
  secondary: {
    backgroundColor: '#24173E',
    borderWidth: 1,
    borderColor: '#52317E',
  },
  text: {
    fontSize: 16,
    fontWeight: '900',
  },
  primaryText: {
    color: '#091103',
  },
  secondaryText: {
    color: '#F5F7FB',
  },
  disabled: {
    opacity: 0.6,
  },
});
