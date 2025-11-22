import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Category = 'Mind' | 'Body' | 'Purpose' | 'Relationships' | 'Creativity';

export type Quest = {
  id: string;
  title: string;
  category: Category;
  type: 'micro' | 'macro';
  difficulty: number; // 1-5
  completed: boolean;
  durationMin: number; // timer duration in minutes
  timerRunning?: boolean;
  remainingSec?: number; // countdown remaining
  tags?: {
    timeOfDay?: 'morning' | 'afternoon' | 'evening';
    energy?: 'low' | 'medium' | 'high';
    social?: 'solo' | 'social';
    location?: 'indoors' | 'outdoors';
  };
  contextHint?: string; // e.g., "Yesterday you maintained momentum; today we build on it."
};

export type HistoryEntry = {
  questId: string;
  title: string;
  category: Category;
  completedAt: string; // ISO timestamp
};

type State = {
  xp: number;
  level: number;
  mood: 'Calm' | 'Energized' | 'Stressed' | 'Low' | null;
  quests: Quest[];
  history: HistoryEntry[];
  streakDays: number;
  lastCompletedDate?: string; // ISO date (YYYY-MM-DD)
  hydrated: boolean; // persisted state hydrated
  settings?: {
    notificationsEnabled?: boolean;
  };
  traits?: {
    mindBias?: number; // 0-1
    bodyBias?: number;
    purposeBias?: number;
    relationshipsBias?: number;
    creativityBias?: number;
  };
  addXP: (amount: number) => void;
  setMood: (mood: State['mood']) => void;
  generateDailyQuests: (mood: State['mood']) => void;
  startTimer: (id: string) => void;
  stopTimer: (id: string) => void;
  tickTimer: (id: string) => void;
  completeQuest: (id: string) => void;
  filterCategory?: Category | 'All';
  setFilterCategory: (c: State['filterCategory']) => void;
  resetAll: () => void;
  importState: (payload: Partial<State>) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setTraits: (partial: Partial<NonNullable<State['traits']>>) => void;
};

const levelForXP = (xp: number) => Math.floor(Math.sqrt(xp / 100));
const todayStr = () => new Date().toISOString().slice(0, 10);

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      xp: 0,
      level: 0,
      mood: null,
      quests: [],
      history: [],
      streakDays: 0,
      lastCompletedDate: undefined,
      hydrated: false,
      traits: { mindBias: 0.2, bodyBias: 0.2, purposeBias: 0.2, relationshipsBias: 0.2, creativityBias: 0.2 },
      filterCategory: 'All',
      addXP: (amount) => set((s) => ({ xp: s.xp + amount, level: levelForXP(s.xp + amount) })),
      setMood: (mood) => set({ mood }),
      setFilterCategory: (c) => set({ filterCategory: c }),
      setNotificationsEnabled: (enabled) => set((s) => ({ settings: { ...(s.settings || {}), notificationsEnabled: enabled } })),
      setTraits: (partial) => set((s) => ({ traits: { ...(s.traits || {}), ...(partial || {}) } })),
      startTimer: (id) => set((s) => ({
        quests: s.quests.map(q => q.id === id ? { ...q, timerRunning: true, remainingSec: (q.remainingSec ?? q.durationMin * 60) } : q)
      })),
      stopTimer: (id) => set((s) => ({
        quests: s.quests.map(q => q.id === id ? { ...q, timerRunning: false } : q)
      })),
      tickTimer: (id) => set((s) => ({
        quests: s.quests.map(q => {
          if (q.id !== id || !q.timerRunning || (q.remainingSec ?? 0) <= 0) return q;
          const next = (q.remainingSec ?? q.durationMin * 60) - 1;
          if (next <= 0) {
            // Auto-complete on finish
            const nowIso = new Date().toISOString();
            const today = todayStr();
            const newStreak = s.lastCompletedDate === today ? s.streakDays : s.lastCompletedDate ? (new Date(today) > new Date(s.lastCompletedDate) ? s.streakDays + 1 : s.streakDays) : 1;
            set({
              xp: s.xp + 50,
              level: levelForXP(s.xp + 50),
              lastCompletedDate: today,
              streakDays: newStreak,
              history: [...s.history, { questId: q.id, title: q.title, category: q.category, completedAt: nowIso }],
            });
            return { ...q, completed: true, timerRunning: false, remainingSec: 0 };
          }
          return { ...q, remainingSec: next };
        })
      })),
      completeQuest: (id) => set((s) => {
        const nowIso = new Date().toISOString();
        const today = todayStr();
        const newStreak = s.lastCompletedDate === today ? s.streakDays : s.lastCompletedDate ? (new Date(today) > new Date(s.lastCompletedDate) ? s.streakDays + 1 : s.streakDays) : 1;
        const updatedQuests = s.quests.map(q => q.id === id ? { ...q, completed: true, timerRunning: false } : q);
        const completed = s.quests.find(q => q.id === id);
        const newHistory = completed ? [...s.history, { questId: id, title: completed.title, category: completed.category, completedAt: nowIso }] : s.history;
        return {
          quests: updatedQuests,
          xp: s.xp + 50,
          level: levelForXP(s.xp + 50),
          lastCompletedDate: today,
          streakDays: newStreak,
          history: newHistory,
        };
      }),
      generateDailyQuests: (mood) => {
        const base: Quest[] = [
          { id: 'q1', title: '2-minute breath reset', category: 'Mind', type: 'micro', difficulty: 1, completed: false, durationMin: 2, tags: { timeOfDay: 'morning', energy: 'low', social: 'solo', location: 'indoors' } },
          { id: 'q2', title: '10-minute stretch walk', category: 'Body', type: 'micro', difficulty: 2, completed: false, durationMin: 10, tags: { timeOfDay: 'afternoon', energy: 'medium', social: 'solo', location: 'outdoors' } },
          { id: 'q3', title: 'Send a gratitude message', category: 'Relationships', type: 'micro', difficulty: 1, completed: false, durationMin: 3, tags: { timeOfDay: 'evening', energy: 'low', social: 'social', location: 'indoors' } },
          { id: 'q4', title: 'Outline one macro step', category: 'Purpose', type: 'macro', difficulty: 3, completed: false, durationMin: 15, tags: { timeOfDay: 'morning', energy: 'medium', social: 'solo', location: 'indoors' } },
          { id: 'q5', title: '5-minute idea sketch', category: 'Creativity', type: 'micro', difficulty: 2, completed: false, durationMin: 5, tags: { timeOfDay: 'evening', energy: 'medium', social: 'solo', location: 'indoors' } },
        ];

        const diffAdj = mood === 'Low' ? -1 : mood === 'Stressed' ? -0.5 : mood === 'Energized' ? +1 : 0;

        // Compute completion rate over the past 2 days
        const history = get().history || [];
        const now = new Date();
        const twoDaysAgo = new Date(now);
        twoDaysAgo.setDate(now.getDate() - 2);
        const recent = history.filter(h => new Date(h.completedAt) >= twoDaysAgo);
        const recentQuestIds = new Set(recent.map(h => h.questId));
        const recentCompletedCount = recent.length;
        const recentAssignedCount = recentQuestIds.size || base.length; // fallback
        const completionRate = recentAssignedCount > 0 ? (recentCompletedCount / recentAssignedCount) : 0;

        let pool = base.map(q => ({ ...q, difficulty: Math.max(1, Math.min(5, Math.round(q.difficulty + diffAdj))) }));

        // Apply trait category bias to selection weights
        const traits = get().traits || { mindBias: 0.2, bodyBias: 0.2, purposeBias: 0.2, relationshipsBias: 0.2, creativityBias: 0.2 };
        const weights: Record<Category, number> = {
          Mind: traits.mindBias ?? 0.2,
          Body: traits.bodyBias ?? 0.2,
          Purpose: traits.purposeBias ?? 0.2,
          Relationships: traits.relationshipsBias ?? 0.2,
          Creativity: traits.creativityBias ?? 0.2,
        };
        const pickWeighted = (items: Quest[], count: number) => {
          const out: Quest[] = [];
          const byCat: Record<Category, Quest[]> = {
            Mind: items.filter(i => i.category === 'Mind'),
            Body: items.filter(i => i.category === 'Body'),
            Purpose: items.filter(i => i.category === 'Purpose'),
            Relationships: items.filter(i => i.category === 'Relationships'),
            Creativity: items.filter(i => i.category === 'Creativity'),
          };
          const cats: Category[] = ['Mind','Body','Purpose','Relationships','Creativity'];
          for (let i = 0; i < count; i++) {
            const total = cats.reduce((acc, c) => acc + (weights[c] || 0), 0);
            let r = Math.random() * total;
            let picked: Category = cats[0];
            for (const c of cats) {
              r -= weights[c];
              if (r <= 0) { picked = c; break; }
            }
            const poolForCat = byCat[picked];
            if (poolForCat.length) {
              const idx = Math.floor(Math.random() * poolForCat.length);
              out.push(poolForCat.splice(idx, 1)[0]);
            } else {
              const fallback = items[Math.floor(Math.random() * items.length)];
              out.push(fallback);
            }
          }
          return out;
        };

        if (completionRate < 0.5) {
          // Reduce quest load: pick fewer micro quests, easier difficulty
          pool = pool.map(q => ({ ...q, difficulty: Math.max(1, q.difficulty - 1) }));
          const micros = pool.filter(q => q.type === 'micro');
          set({ quests: pickWeighted(micros, 3) });
          return;
        }

        if (completionRate >= 0.8) {
          // Increase micro-quest intensity slightly
          pool = pool.map(q => q.type === 'micro' ? { ...q, difficulty: Math.min(5, q.difficulty + 1) } : q);
        }

        set({ quests: pickWeighted(pool, 5) });
      },
      resetAll: () => set({ xp: 0, level: 0, mood: null, quests: [], history: [], streakDays: 0, lastCompletedDate: undefined }),
      importState: (payload) => set((s) => ({
        xp: payload.xp ?? s.xp,
        level: payload.level ?? s.level,
        mood: (payload as any).mood ?? s.mood,
        quests: (payload as any).quests ?? s.quests,
        history: (payload as any).history ?? s.history,
        streakDays: (payload as any).streakDays ?? s.streakDays,
        lastCompletedDate: (payload as any).lastCompletedDate ?? s.lastCompletedDate,
        traits: (payload as any).traits ?? s.traits,
        settings: (payload as any).settings ?? s.settings,
      })),
    }),
    {
      name: 'humanos-store',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      migrate: (persistedState, version) => {
        // Basic migration to ensure new fields exist and are sane
        const state = persistedState as Partial<State> | undefined;
        if (!state) return {
          xp: 0, level: 0, mood: null, quests: [], history: [], streakDays: 0, lastCompletedDate: undefined, hydrated: false, filterCategory: 'All', traits: { mindBias: 0.2, bodyBias: 0.2, purposeBias: 0.2, relationshipsBias: 0.2, creativityBias: 0.2 }, settings: { notificationsEnabled: false }
        } as State;
        // Ensure arrays
        if (!Array.isArray(state.history)) state.history = [];
        if (!Array.isArray(state.quests)) state.quests = [];
        // Ensure new flags
        (state as any).hydrated = false;
        // Ensure traits/settings
        (state as any).traits = state.traits ?? { mindBias: 0.2, bodyBias: 0.2, purposeBias: 0.2, relationshipsBias: 0.2, creativityBias: 0.2 };
        (state as any).settings = state.settings ?? { notificationsEnabled: false };
        // Backfill quest fields
        state.quests = (state.quests || []).map(q => ({
          ...q,
          durationMin: q.durationMin ?? 5,
          tags: q.tags ?? {},
          remainingSec: q.remainingSec ?? undefined,
        }));
        return state as State;
      },
      onRehydrateStorage: () => (state) => {
        state?.set(() => ({ hydrated: true }));
      },
      partialize: (s) => ({
        xp: s.xp,
        level: s.level,
        mood: s.mood,
        quests: s.quests,
        history: s.history,
        streakDays: s.streakDays,
        lastCompletedDate: s.lastCompletedDate,
        filterCategory: s.filterCategory,
        traits: s.traits,
        settings: s.settings,
      }),
    }
  )
);