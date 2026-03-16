import { Component, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type Props = {
  children: ReactNode;
};

type State = {
  error: Error | null;
};

export class GlobalErrorBoundary extends Component<Props, State> {
  state: State = {
    error: null,
  };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: unknown) {
    console.error('[global-error-boundary] Unhandled app error', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.subtitle}>
            The app hit a runtime error. The details below should help us debug it quickly.
          </Text>
          <View style={styles.card}>
            <Text style={styles.label}>Error</Text>
            <Text style={styles.message}>{this.state.error.message}</Text>
            {this.state.error.stack ? <Text style={styles.stack}>{this.state.error.stack}</Text> : null}
          </View>
          <Pressable style={styles.button} onPress={this.handleRetry}>
            <Text style={styles.buttonText}>Retry</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050816',
  },
  content: {
    padding: 24,
    gap: 16,
    justifyContent: 'center',
    flexGrow: 1,
  },
  title: {
    color: '#F5F7FB',
    fontSize: 28,
    fontWeight: '900',
  },
  subtitle: {
    color: '#A7B0C1',
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#101427',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#222948',
    padding: 16,
    gap: 10,
  },
  label: {
    color: '#A3FF12',
    fontWeight: '800',
  },
  message: {
    color: '#F5F7FB',
    fontWeight: '700',
  },
  stack: {
    color: '#CBD5E1',
    fontSize: 12,
    lineHeight: 18,
  },
  button: {
    borderRadius: 16,
    backgroundColor: '#A3FF12',
    alignItems: 'center',
    paddingVertical: 14,
  },
  buttonText: {
    color: '#091103',
    fontWeight: '900',
  },
});
