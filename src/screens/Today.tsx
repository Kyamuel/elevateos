import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, FlatList, Animated } from 'react-native';
import { useStore } from '../store';
import { useTheme } from '../theme/ThemeProvider';
import { ThemeKey } from '../theme/palettes';
import { Ionicons } from '@expo/vector-icons';

const themes: ThemeKey[] = ['serenity', 'neoMythic', 'earthbound'];

export default function TodayScreen() {
  const { quests, completeQuest, xp, level, startTimer, stopTimer, tickTimer, filterCategory, setFilterCategory, hydrated } = useStore();
  const { colors, setThemeKey } = useTheme();
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      quests.forEach(q => {
        if (q.timerRunning) tickTimer(q.id);
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [quests]);

  const onComplete = (id: string) => {
    completeQuest(id);
    Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  };

  if (!hydrated) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}>
        <View style={{ height: 20, width: 160, backgroundColor: colors.surface, borderRadius: 8, marginBottom: 12 }} />
        {[...Array(5)].map((_, i) => (
          <View key={i} style={{ backgroundColor: colors.surface, padding: 12, borderRadius: 12, marginBottom: 8 }}>
            <View style={{ height: 14, backgroundColor: '#00000022', borderRadius: 6, marginBottom: 6 }} />
            <View style={{ height: 12, backgroundColor: '#0000001a', borderRadius: 6, width: '60%' }} />
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '600' }}>Today</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {themes.map(t => (
            <Pressable key={t} onPress={() => setThemeKey(t)} style={{ paddingHorizontal: 10, paddingVertical: 6, backgroundColor: colors.surface, borderRadius: 8 }}>
              <Text style={{ color: colors.text }}>{t.replace('neoMythic', 'mythic')}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text style={{ color: colors.text, opacity: 0.8 }}>XP: {xp} · Level: {level}</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {(['All','Mind','Body','Purpose','Relationships','Creativity'] as const).map(c => (
            <Pressable key={c} onPress={() => setFilterCategory(c)} style={{ paddingHorizontal: 8, paddingVertical: 6, backgroundColor: colors.surface, borderRadius: 8 }}>
              <Text style={{ color: colors.text, opacity: filterCategory === c ? 1 : 0.7 }}>{c}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={quests.filter(q => filterCategory === 'All' || q.category === filterCategory)}
        keyExtractor={(q) => q.id}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        renderItem={({ item }) => (
          <Animated.View style={{ backgroundColor: colors.surface, padding: 12, borderRadius: 12, transform: [{ scale: pulse.interpolate({ inputRange: [0,1], outputRange: [1, 1.03] }) }] }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '500' }}>{item.title}</Text>
              <Ionicons name={item.category === 'Mind' ? 'leaf-outline' : item.category === 'Body' ? 'walk-outline' : item.category === 'Purpose' ? 'flag-outline' : item.category === 'Relationships' ? 'people-outline' : 'color-palette-outline'} size={20} color={colors.text} />
            </View>
            <Text style={{ color: colors.text, opacity: 0.7 }}>Category: {item.category} · {item.type} · Diff {item.difficulty}</Text>
            <Text style={{ color: colors.text, opacity: 0.7 }}>Timer: {item.durationMin}m · Remaining: {item.remainingSec ?? item.durationMin * 60}s</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <Pressable onPress={() => startTimer(item.id)} style={{ backgroundColor: colors.secondary, paddingVertical: 8, borderRadius: 8, flex: 1 }}>
                <Text style={{ color: '#fff', textAlign: 'center' }}>Start</Text>
              </Pressable>
              <Pressable onPress={() => stopTimer(item.id)} style={{ backgroundColor: colors.accent, paddingVertical: 8, borderRadius: 8, flex: 1 }}>
                <Text style={{ color: '#fff', textAlign: 'center' }}>Pause</Text>
              </Pressable>
              <Pressable
                disabled={item.completed}
                onPress={() => onComplete(item.id)}
                style={{ backgroundColor: colors.primary, paddingVertical: 8, borderRadius: 8, flex: 1, opacity: item.completed ? 0.5 : 1 }}
              >
                <Text style={{ color: '#fff', textAlign: 'center' }}>{item.completed ? 'Done' : 'Complete'}</Text>
              </Pressable>
            </View>
          </Animated.View>
        )}
      />
    </View>
  );
}