import React, { useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useStore } from '../store';
import { useTheme } from '../theme/ThemeProvider';

const moods = ['Calm', 'Energized', 'Stressed', 'Low'] as const;

export default function CompanionScreen() {
  const { mood, setMood, generateDailyQuests } = useStore();
  const { colors } = useTheme();

  useEffect(() => {
    // Generate quests on first load or when mood changes
    generateDailyQuests(mood);
  }, [mood]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}>
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: '600', marginBottom: 12 }}>Emotional Companion</Text>
      <Text style={{ color: colors.text, opacity: 0.8, marginBottom: 12 }}>How are you feeling right now?</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {moods.map(m => (
          <Pressable key={m} onPress={() => setMood(m)} style={{ paddingHorizontal: 12, paddingVertical: 10, backgroundColor: colors.surface, borderRadius: 10 }}>
            <Text style={{ color: colors.text }}>{m}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ marginTop: 16 }}>
        <Text style={{ color: colors.text }}>
          {mood ? `You are feeling ${mood}. I adjusted today’s quests to fit your energy.` : 'Pick a mood to calibrate your day.'}
        </Text>
      </View>
    </View>
  );
}