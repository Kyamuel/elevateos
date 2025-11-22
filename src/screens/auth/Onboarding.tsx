import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useDispatch } from 'react-redux';
import { setOnboardingCompleted } from '../../store/slices/authSlice';

export default function Onboarding() {
  const dispatch = useDispatch();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>ElevateOS — Elevate Yourself</Text>
      <Text style={styles.desc}>Complete daily quests to grow from F to SSS rank.</Text>
      <Button title="Get Started" onPress={() => dispatch(setOnboardingCompleted(true))} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  desc: { fontSize: 14, textAlign: 'center', marginBottom: 16 },
});