import { createSlice } from '@reduxjs/toolkit';

export type Rank = 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

const order: Rank[] = ['F','E','D','C','B','A','S','SS','SSS'];

type RankState = { current: Rank; progress: number }; // 0-100

const initialState: RankState = {
  current: 'F',
  progress: 0,
};

const rankSlice = createSlice({
  name: 'rank',
  initialState,
  reducers: {
    addProgress(state, action: { payload: number }) {
      state.progress = Math.min(100, state.progress + action.payload);
      if (state.progress >= 100) {
        const idx = order.indexOf(state.current);
        state.current = order[Math.min(order.length - 1, idx + 1)];
        state.progress = 0;
      }
    },
    setRank(state, action: { payload: Rank }) {
      state.current = action.payload;
      state.progress = 0;
    },
  },
});

export const { addProgress, setRank } = rankSlice.actions;
export default rankSlice.reducer;