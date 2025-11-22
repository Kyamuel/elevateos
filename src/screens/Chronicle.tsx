import React, { useMemo } from 'react';
import { View, Text, Pressable, Platform, Alert } from 'react-native';
import { useStore } from '../store';
import { useTheme } from '../theme/ThemeProvider';

export default function ChronicleScreen() {
  const { xp, level, mood, history, streakDays } = useStore();
  const { colors } = useTheme();
  const jsonData = () => JSON.stringify({ mood, xp, level, history }, null, 2);
  const mdData = () => {
    const lines = [
      `# Life Chronicle`,
      `Mood: ${mood ?? '—'}`,
      `XP: ${xp} · Level: ${level}`,
      `Streak: ${streakDays} days`,
      '',
      '## Completed Quests',
    ];
    history.forEach(h => lines.push(`- ${new Date(h.completedAt).toLocaleString()}: ${h.title} (${h.category})`));
    return lines.join('\n');
  };

  const download = (filename: string, text: string, type: string) => {
    if (Platform.OS === 'web') {
      const blob = new Blob([text], { type });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      Alert.alert('Export', 'Showing export in console for now.');
      // eslint-disable-next-line no-console
      console.log(filename + '\n' + text);
    }
  };

  const weeklySummary = () => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = history.filter(h => new Date(h.completedAt).getTime() >= sevenDaysAgo);
    const countByCat = recent.reduce<Record<string, number>>((acc, h) => { acc[h.category] = (acc[h.category] ?? 0) + 1; return acc; }, {});
    return `Weekly Ceremony\nQuests: ${recent.length}\nBy Category: ${Object.entries(countByCat).map(([k,v]) => `${k} ${v}`).join(', ')}`;
  };

  const weeklyArcs = useMemo(() => {
    // Group by ISO week label
    const toWeekLabel = (d: Date) => {
      const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      const dayNum = date.getUTCDay() || 7;
      date.setUTCDate(date.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
      const weekNum = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
      return `${date.getUTCFullYear()}-W${String(weekNum).padStart(2, '0')}`;
    };
    const map: Record<string, Record<'Mind'|'Body'|'Purpose'|'Relationships'|'Creativity', number>> = {};
    history.forEach(h => {
      const w = toWeekLabel(new Date(h.completedAt));
      map[w] ??= { Mind: 0, Body: 0, Purpose: 0, Relationships: 0, Creativity: 0 };
      (map[w] as any)[h.category] += 1;
    });
    return map;
  }, [history]);

  const monthlyArcs = useMemo(() => {
    const now = new Date();
    const monthAgo = new Date(now);
    monthAgo.setDate(now.getDate() - 30);
    const cats: Record<'Mind'|'Body'|'Purpose'|'Relationships'|'Creativity', number> = { Mind: 0, Body: 0, Purpose: 0, Relationships: 0, Creativity: 0 };
    history.filter(h => new Date(h.completedAt) >= monthAgo).forEach(h => { cats[h.category as keyof typeof cats] += 1; });
    return cats;
  }, [history]);
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}>
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: '600', marginBottom: 12 }}>Life Chronicle</Text>
      <Text style={{ color: colors.text, opacity: 0.8 }}>Mood: {mood ?? '—'}</Text>
      <Text style={{ color: colors.text, opacity: 0.8 }}>XP: {xp} · Level: {level}</Text>
      <Text style={{ color: colors.text, opacity: 0.8 }}>Streak: {streakDays} days</Text>
      <View style={{ marginTop: 16 }}>
        <Text style={{ color: colors.text }}>Export your chronicle as JSON or Markdown.</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <Pressable onPress={() => download('chronicle.json', jsonData(), 'application/json')} style={{ backgroundColor: colors.primary, paddingVertical: 8, borderRadius: 8, paddingHorizontal: 12 }}>
            <Text style={{ color: '#fff' }}>Export JSON</Text>
          </Pressable>
          <Pressable onPress={() => download('chronicle.md', mdData(), 'text/markdown')} style={{ backgroundColor: colors.secondary, paddingVertical: 8, borderRadius: 8, paddingHorizontal: 12 }}>
            <Text style={{ color: '#fff' }}>Export Markdown</Text>
          </Pressable>
        </View>
        <View style={{ marginTop: 16, backgroundColor: colors.surface, padding: 12, borderRadius: 12 }}>
          <Text style={{ color: colors.text, fontWeight: '600' }}>Weekly Ceremony</Text>
          <Text style={{ color: colors.text, marginTop: 6 }}>{weeklySummary()}</Text>
        </View>
        <View style={{ marginTop: 16 }}>
          <Text style={{ color: colors.text, fontWeight: '600', marginBottom: 8 }}>Weekly Arcs</Text>
          {Object.entries(weeklyArcs).map(([weekLabel, cats]) => {
            const total = Object.values(cats).reduce((a, b) => a + b, 0) || 1;
            return (
              <View key={weekLabel} style={{ marginBottom: 8 }}>
                <Text style={{ color: colors.text, opacity: 0.8, marginBottom: 4 }}>{weekLabel}</Text>
                <View style={{ flexDirection: 'row', height: 18, borderRadius: 9, overflow: 'hidden', backgroundColor: colors.surface }}>
                  {(['Mind','Body','Purpose','Relationships','Creativity'] as const).map(cat => {
                    const w = ((cats[cat] || 0) / total) * 100;
                    const bg = cat === 'Mind' ? '#7FB3D5' : cat === 'Body' ? '#76D7C4' : cat === 'Purpose' ? '#F7DC6F' : cat === 'Relationships' ? '#E59866' : '#BB8FCE';
                    return <View key={cat} style={{ width: `${w}%`, backgroundColor: bg }} />
                  })}
                </View>
              </View>
            );
          })}
        </View>
        <View style={{ marginTop: 16 }}>
          <Text style={{ color: colors.text, fontWeight: '600', marginBottom: 8 }}>Monthly Arcs</Text>
          {(() => {
            const max = Math.max(...Object.values(monthlyArcs), 1);
            return (
              <View>
                {(['Mind','Body','Purpose','Relationships','Creativity'] as const).map(cat => (
                  <View key={cat} style={{ marginBottom: 6 }}>
                    <Text style={{ color: colors.text, opacity: 0.8 }}>{cat}</Text>
                    <View style={{ height: 10, backgroundColor: colors.surface, borderRadius: 5 }}>
                      <View style={{ width: `${(monthlyArcs[cat] / max) * 100}%`, height: 10, backgroundColor: '#999', borderRadius: 5 }} />
                    </View>
                  </View>
                ))}
              </View>
            );
          })()}
        </View>
      </View>
    </View>
  );
}