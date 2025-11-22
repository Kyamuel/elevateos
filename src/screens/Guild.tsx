import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export default function GuildScreen() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}>
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: '600', marginBottom: 12 }}>Guilds</Text>
      <Text style={{ color: colors.text }}>
        Future: create guilds, shared quests, collective XP, and accountability loops.
      </Text>
    </View>
  );
}