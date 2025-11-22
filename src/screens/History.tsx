import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

export default function History() {
  const { history, streak } = useSelector((s: RootState) => s.quests);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Streak: {streak} days</Text>
      {history.slice(-20).map(item => (
        <Text key={item.id} style={styles.item}>
          {item.date}: {item.title} {item.completed ? '✅' : '❌'}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 12 },
  item: { fontSize: 14, marginVertical: 4 },
});