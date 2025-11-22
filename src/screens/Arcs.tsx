import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export default function ArcsScreen() {
  const { colors } = useTheme();
  const skills = [
    { name: 'Mind', level: 1 },
    { name: 'Body', level: 1 },
    { name: 'Purpose', level: 1 },
    { name: 'Relationships', level: 1 },
    { name: 'Creativity', level: 1 },
  ];
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}>
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: '600', marginBottom: 12 }}>Growth Arcs</Text>
      {skills.map(s => (
        <View key={s.name} style={{ backgroundColor: colors.surface, padding: 12, borderRadius: 12, marginBottom: 8 }}>
          <Text style={{ color: colors.text, fontSize: 16 }}>{s.name} · Lv {s.level}</Text>
          <View style={{ height: 6, backgroundColor: colors.secondary, borderRadius: 4, marginTop: 6 }} />
        </View>
      ))}
      <Text style={{ color: colors.text, opacity: 0.8 }}>
        Future: skill trees, unlockables, and arc milestones tied to your quests.
      </Text>
    </View>
  );
}