import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import { setChildId, api } from './src/api';

export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // First, try using the default child ID that the agent seeds lessons for.
      // The default CHILD_ID is already 'arya-001' in api.ts.
      try {
        const dashboard = await api.getDashboard();
        if (dashboard && dashboard.childId) {
          // Dashboard loaded successfully — child exists, keep using this ID
          setReady(true);
          return;
        }
      } catch {
        // Default child doesn't exist — fall through to create one
      }

      // Fallback: create a new child profile if none exists
      try {
        const child = await api.createChild('Arya', 7);
        if (child && child.id) {
          setChildId(child.id);
        }
      } catch {
        // Creation failed — that's OK, HomeScreen will show a retry
      }

      setReady(true);
    } catch (err: any) {
      // If BFF is unreachable, still launch the app — HomeScreen
      // will show a friendly error with retry
      setReady(true);
    }
  };

  if (!ready) {
    return (
      <View style={styles.splash}>
        <Text style={styles.splashEmoji}>🦉</Text>
        <Text style={styles.splashTitle}>Arya's World</Text>
        <ActivityIndicator size="large" color="#6C5CE7" style={{ marginTop: 20 }} />
        <StatusBar style="dark" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <AppNavigator />
    </>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F7FF',
  },
  splashEmoji: {
    fontSize: 100,
  },
  splashTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#6C5CE7',
    marginTop: 16,
  },
});
