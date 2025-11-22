import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type Stats = {
  strength: number;
  focus: number;
  discipline: number;
  confidence: number;
  wellbeing: number;
};

type StatsState = {
  value: Stats;
};

const initialState: StatsState = {
  value: { strength: 0, focus: 0, discipline: 0, confidence: 0, wellbeing: 0 },
};

const statsSlice = createSlice({
  name: 'stats',
  initialState,
  reducers: {
    incrementStats(state, action: PayloadAction<Partial<Stats>>) {
      for (const key of Object.keys(action.payload) as (keyof Stats)[]) {
        state.value[key] += action.payload[key] || 0;
      }
    },
    resetStats(state) {
      state.value = { strength: 0, focus: 0, discipline: 0, confidence: 0, wellbeing: 0 };
    },
  },
});

export const { incrementStats, resetStats } = statsSlice.actions;
export default statsSlice.reducer;