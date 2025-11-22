import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { seedToday, completeQuest } from '../store/slices/questsSlice';
import { addProgress } from '../store/slices/rankSlice';
import { incrementStats } from '../store/slices/statsSlice';

export default function Dashboard() {
  const dispatch = useDispatch();
  const { today } = useSelector((s: RootState) => s.quests);
  const { current, progress } = useSelector((s: RootState) => s.rank);

  useEffect(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    if (!today.length) dispatch(seedToday(todayStr));
  }, [dispatch, today.length]);

  const handleComplete = (id: string) => {
    dispatch(completeQuest(id));
    dispatch(addProgress(20));
    dispatch(incrementStats({ discipline: 1, focus: 1 }));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rank: {current} ({progress}%)</Text>
      {today.map(q => (
        <Text key={q.id} style={styles.quest} onPress={() => handleComplete(q.id)}>
          {q.completed ? '✅ ' : '⬜ '} {q.title} · {q.category} · diff {q.difficulty}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 12 },
  quest: { fontSize: 16, marginVertical: 6 },
});