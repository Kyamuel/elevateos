import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type QuestCategory = 'physical' | 'mental' | 'spiritual' | 'discipline';

export type Quest = {
  id: string;
  title: string;
  category: QuestCategory;
  difficulty: number; // 1-5
  completed: boolean;
  date: string; // YYYY-MM-DD
};

type QuestsState = {
  today: Quest[];
  history: Quest[];
  streak: number;
};

const initialState: QuestsState = {
  today: [],
  history: [],
  streak: 0,
};

function generateDailyQuests(date: string): Quest[] {
  const base: Quest[] = [
    { id: `q-${date}-1`, title: '10-minute stretch', category: 'physical', difficulty: 1, completed: false, date },
    { id: `q-${date}-2`, title: '5-minute focus breath', category: 'mental', difficulty: 1, completed: false, date },
    { id: `q-${date}-3`, title: 'Gratitude journal entry', category: 'spiritual', difficulty: 1, completed: false, date },
    { id: `q-${date}-4`, title: 'No phone 30 min after wake', category: 'discipline', difficulty: 2, completed: false, date },
  ];
  return base;
}

const questsSlice = createSlice({
  name: 'quests',
  initialState,
  reducers: {
    seedToday(state, action: PayloadAction<string>) {
      state.today = generateDailyQuests(action.payload);
    },
    completeQuest(state, action: PayloadAction<string>) {
      const q = state.today.find(q => q.id === action.payload);
      if (q && !q.completed) {
        q.completed = true;
      }
    },
    endDay(state) {
      const completedCount = state.today.filter(q => q.completed).length;
      // streak logic: all completed → increment, else reset
      if (completedCount === state.today.length && state.today.length > 0) {
        state.streak += 1;
      } else {
        state.streak = 0;
      }
      state.history.push(...state.today);
      state.today = [];
    },
    applyDifficultyScaling(state) {
      // Simple scaling: if streak >= 3, increase difficulty for tomorrow
      state.today = state.today.map(q => ({ ...q, difficulty: Math.min(5, q.difficulty + (state.streak >= 3 ? 1 : 0)) }));
    },
  },
});

export const { seedToday, completeQuest, endDay, applyDifficultyScaling } = questsSlice.actions;
export default questsSlice.reducer;