import React from 'react';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ErrorBoundaryState = {
  hasError: boolean;
  error?: Error;
};

export default class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  async componentDidCatch(error: Error, info: any) {
    try {
      const entry = { error: error?.message ?? String(error), stack: (error as any)?.stack, info, ts: new Date().toISOString() };
      const existingRaw = await AsyncStorage.getItem('@humanos:errorLogs');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      existing.push(entry);
      // keep last 50
      await AsyncStorage.setItem('@humanos:errorLogs', JSON.stringify(existing.slice(-50)));
    } catch (e) {
      // no-op
    }
  }

  reset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8 }}>Something went wrong</Text>
          <Text style={{ textAlign: 'center', opacity: 0.7, marginBottom: 16 }}>An unexpected error occurred. You can try to reload the app.</Text>
          <Pressable onPress={this.reset} style={{ backgroundColor: '#333', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 }}>
            <Text style={{ color: '#fff' }}>Reload</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children as any;
  }
}