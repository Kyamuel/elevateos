import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import questsReducer from './slices/questsSlice';
import statsReducer from './slices/statsSlice';
import rankReducer from './slices/rankSlice';
import avatarReducer from './slices/avatarSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    quests: questsReducer,
    stats: statsReducer,
    rank: rankReducer,
    avatar: avatarReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;