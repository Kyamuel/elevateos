import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type User = {
  id: string;
  email: string;
  name: string;
  photoUrl?: string;
  rank: string;
};

type AuthState = {
  user: User | null;
  onboardingCompleted: boolean;
};

const initialState: AuthState = {
  user: null,
  onboardingCompleted: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<User | null>) {
      state.user = action.payload;
    },
    setOnboardingCompleted(state, action: PayloadAction<boolean>) {
      state.onboardingCompleted = action.payload;
    },
    logout(state) {
      state.user = null;
      state.onboardingCompleted = false;
    },
  },
});

export const { setUser, setOnboardingCompleted, logout } = authSlice.actions;
export default authSlice.reducer;