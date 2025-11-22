import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

const badges = [
  { id: 'b1', title: 'First Steps', desc: 'Complete your first quest', threshold: 1 },
  { id: 'b2', title: 'Consistency', desc: '3-day streak', threshold: 3 },
  { id: 'b3', title: 'Rising Star', desc: 'Reach rank C', rank: 'C' },
  { id: 'b4', title: 'Elite', desc: 'Reach rank A', rank: 'A' },
];

export default function Achievements() {
  const { history, streak } = useSelector((s: RootState) => s.quests);
  const { current } = useSelector((s: RootState) => s.rank);

  const completedCount = history.filter(h => h.completed).length;

  const unlocked = badges.filter(b => {
    if (b.threshold) {
      if (b.id === 'b1') return completedCount >= b.threshold;
      if (b.id === 'b2') return streak >= b.threshold;
    }
    if (b.rank) return current >= (b.rank as any);
    return false;
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Achievements</Text>
      {badges.map(b => (
        <Text key={b.id} style={styles.badge}>
          {unlocked.find(u => u.id === b.id) ? '🏅' : '🔒'} {b.title} — {b.desc}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 12 },
  badge: { fontSize: 16, marginVertical: 6 },
});