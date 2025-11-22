import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, Pressable, Switch, TextInput, Platform, ScrollView } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { ThemeKey } from '../theme/palettes';
import { useStore } from '../store';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '@react-native-community/slider';

const themes: ThemeKey[] = ['serenity', 'neoMythic', 'earthbound'];

export default function SettingsScreen() {
  const { colors, themeKey, setThemeKey } = useTheme();
  const { settings, traits, history, quests, xp, level, streakDays, resetAll, importState, setNotificationsEnabled, setTraits } = useStore();
  const [notifEnabled, setNotifEnabled] = useState<boolean>(!!settings?.notificationsEnabled);
  const version = Constants.expoConfig?.version || (Constants as any).manifest?.version || '0.0.0';
  const [importText, setImportText] = useState('');
  const [errorLogs, setErrorLogs] = useState<any[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const raw = await AsyncStorage.getItem('@humanos:errorLogs');
      if (!mounted) return;
      setErrorLogs(raw ? JSON.parse(raw) : []);
    })();
    return () => { mounted = false; };
  }, []);

  const clearErrorLogs = async () => {
    await AsyncStorage.setItem('@humanos:errorLogs', JSON.stringify([]));
    setErrorLogs([]);
  };

  const exportJSON = () => {
    const payload = {
      version,
      exportedAt: new Date().toISOString(),
      data: { xp, level, streakDays, history, quests },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `humanos-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportMarkdown = () => {
    const lines: string[] = [];
    lines.push(`# HumanOS Chronicle Export`);
    lines.push(`Exported: ${new Date().toISOString()}`);
    lines.push('');
    lines.push(`XP: ${xp} | Level: ${level} | Streak: ${streakDays} days`);
    lines.push('');
    lines.push(`## Recent Completions`);
    history.slice(-20).forEach(h => {
      lines.push(`- ${h.title} (${h.category}) — ${h.completedAt}`);
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `humanos-export-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importText);
      importState(parsed?.data ?? parsed);
      setImportText('');
    } catch (e) {
      // noop for now
    }
  };

  const requestNotifPermissions = async () => {
    if (Platform.OS === 'web') return; // no-op on web
    const { status } = await Notifications.requestPermissionsAsync();
    setNotifEnabled(status === 'granted');
  };

  const scheduleSampleMorning = async () => {
    if (!settings?.notificationsEnabled) return;
    if (Platform.OS === 'web') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'HumanOS Morning Drop', body: 'Your daily quests are ready.' },
      trigger: { hour: 8, minute: 0, repeats: true },
    });
  };
  const scheduleSampleEvening = async () => {
    if (!settings?.notificationsEnabled) return;
    if (Platform.OS === 'web') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Evening Reflection', body: 'Close the loop and note wins.' },
      trigger: { hour: 20, minute: 0, repeats: true },
    });
  };
  const scheduleSampleStreak = async () => {
    if (!settings?.notificationsEnabled) return;
    if (Platform.OS === 'web') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Streak Celebration', body: `Streak: ${streakDays} days — keep it up!` },
      trigger: { seconds: 10 },
    });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: '600', marginBottom: 12 }}>Settings</Text>

      <Text style={{ color: colors.text, opacity: 0.8, marginBottom: 8 }}>Theme</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        {themes.map(t => (
          <Pressable key={t} onPress={() => setThemeKey(t)} style={{ paddingHorizontal: 10, paddingVertical: 6, backgroundColor: themeKey === t ? colors.primary : colors.surface, borderRadius: 8 }}>
            <Text style={{ color: themeKey === t ? '#fff' : colors.text }}>{t.replace('neoMythic', 'mythic')}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={{ color: colors.text, opacity: 0.8, marginBottom: 8 }}>Notifications</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <Text style={{ color: colors.text }}>Enable</Text>
        <Switch value={notifEnabled} onValueChange={(v) => { setNotifEnabled(v); setNotificationsEnabled(v); if (v && Platform.OS !== 'web') requestNotifPermissions(); }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        <Pressable disabled={!notifEnabled} onPress={scheduleSampleMorning} style={{ backgroundColor: colors.surface, padding: 8, borderRadius: 8, opacity: notifEnabled ? 1 : 0.5 }}>
          <Text style={{ color: colors.text }}>Schedule Morning</Text>
        </Pressable>
        <Pressable disabled={!notifEnabled} onPress={scheduleSampleEvening} style={{ backgroundColor: colors.surface, padding: 8, borderRadius: 8, opacity: notifEnabled ? 1 : 0.5 }}>
          <Text style={{ color: colors.text }}>Schedule Evening</Text>
        </Pressable>
        <Pressable disabled={!notifEnabled} onPress={scheduleSampleStreak} style={{ backgroundColor: colors.surface, padding: 8, borderRadius: 8, opacity: notifEnabled ? 1 : 0.5 }}>
          <Text style={{ color: colors.text }}>Schedule Streak</Text>
        </Pressable>
      </View>

      {/* Trait controls */}
      <Text style={{ color: colors.text, opacity: 0.8, marginBottom: 8 }}>Trait Bias</Text>
      {(['Mind','Body','Purpose','Relationships','Creativity'] as const).map(cat => {
        const traitKeys = { Mind: 'mindBias', Body: 'bodyBias', Purpose: 'purposeBias', Relationships: 'relationshipsBias', Creativity: 'creativityBias' } as const;
        const key = traitKeys[cat] as keyof typeof traitKeys | 'mindBias' | 'bodyBias' | 'purposeBias' | 'relationshipsBias' | 'creativityBias';
        const current = (traits as any)?.[key] ?? 0.2;
        const options: Array<{ label: string; val: number }> = [
          { label: 'Low', val: 0.1 },
          { label: 'Med', val: 0.2 },
          { label: 'High', val: 0.3 },
        ];
        return (
          <View key={cat} style={{ marginBottom: 8 }}>
            <Text style={{ color: colors.text }}>{cat}</Text>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
              {options.map(opt => (
                <Pressable
                  key={opt.label}
                  onPress={() => setTraits({ [key]: opt.val } as any)}
                  style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: Math.abs(current - opt.val) < 0.001 ? colors.primary : colors.surface }}
                >
                  <Text style={{ color: Math.abs(current - opt.val) < 0.001 ? '#fff' : colors.text }}>{opt.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        );
      })}

      <Text style={{ color: colors.text, opacity: 0.8, marginBottom: 8 }}>Data Export / Import</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
        <Pressable onPress={exportJSON} style={{ backgroundColor: colors.surface, padding: 8, borderRadius: 8 }}>
          <Text style={{ color: colors.text }}>Export JSON</Text>
        </Pressable>
        <Pressable onPress={exportMarkdown} style={{ backgroundColor: colors.surface, padding: 8, borderRadius: 8 }}>
          <Text style={{ color: colors.text }}>Export Markdown</Text>
        </Pressable>
      </View>
      <TextInput
        placeholder="Paste exported JSON here"
        placeholderTextColor="#888"
        value={importText}
        onChangeText={setImportText}
        style={{ borderWidth: 1, borderColor: colors.surface, color: colors.text, padding: 8, borderRadius: 8, minHeight: 80 }}
        multiline
      />
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        <Pressable onPress={handleImport} style={{ backgroundColor: colors.primary, padding: 8, borderRadius: 8 }}>
          <Text style={{ color: '#fff' }}>Import</Text>
        </Pressable>
        <Pressable onPress={resetAll} style={{ backgroundColor: colors.accent, padding: 8, borderRadius: 8 }}>
          <Text style={{ color: '#fff' }}>Reset Progress</Text>
        </Pressable>
      </View>

      <View style={{ marginTop: 16 }}>
        <Text style={{ color: colors.text, opacity: 0.8 }}>App Version: {version}</Text>
      </View>

      {/* Data & Diagnostics */}
      <View style={{ marginTop: 24 }}>
        <Text style={{ color: colors.text, fontWeight: '600', marginBottom: 8 }}>Data & Diagnostics</Text>
        <Text style={{ color: colors.text, opacity: 0.8, marginBottom: 8 }}>Error Logs ({errorLogs.length})</Text>
        {errorLogs.slice(-10).reverse().map((log, idx) => (
          <View key={idx} style={{ backgroundColor: colors.surface, padding: 8, borderRadius: 8, marginBottom: 6 }}>
            <Text style={{ color: colors.text, fontWeight: '600' }}>{String(log?.error ?? '')}</Text>
            <Text style={{ color: colors.text, opacity: 0.7 }}>{String(log?.ts ?? '')}</Text>
          </View>
        ))}
        <Pressable onPress={clearErrorLogs} style={{ backgroundColor: colors.accent, padding: 8, borderRadius: 8, marginTop: 8 }}>
          <Text style={{ color: '#fff' }}>Clear Error Logs</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
      {/* Fine-grain trait sliders */}
      <Text style={{ color: colors.text, opacity: 0.8, marginBottom: 8 }}>Fine-Grain Trait Tuning</Text>
      {(['Mind','Body','Purpose','Relationships','Creativity'] as const).map(cat => {
        const traitKeys = { Mind: 'mindBias', Body: 'bodyBias', Purpose: 'purposeBias', Relationships: 'relationshipsBias', Creativity: 'creativityBias' } as const;
        const key = traitKeys[cat] as keyof typeof traitKeys | 'mindBias' | 'bodyBias' | 'purposeBias' | 'relationshipsBias' | 'creativityBias';
        const current = (traits as any)?.[key] ?? 0.2;
        return (
          <View key={`slider-${cat}`} style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text }}>{cat}</Text>
              <Text style={{ color: colors.text, opacity: 0.7 }}>{(current).toFixed(2)}</Text>
            </View>
            <Slider
              value={current}
              onValueChange={(val: number | number[]) => {
                const v = Array.isArray(val) ? val[0] : val;
                setTraits({ [key]: v } as any);
              }}
              minimumValue={0.05}
              maximumValue={0.5}
              step={0.05}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.surface}
              thumbTintColor={colors.primary}
              style={{ marginTop: 6 }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text, opacity: 0.6 }}>Low</Text>
              <Text style={{ color: colors.text, opacity: 0.6 }}>High</Text>
            </View>
          </View>
        );
      })}