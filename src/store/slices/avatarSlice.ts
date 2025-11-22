import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type AvatarState = {
  photoUri?: string;
  cartoonUrl?: string;
  loading: boolean;
};

const initialState: AvatarState = {
  photoUri: undefined,
  cartoonUrl: undefined,
  loading: false,
};

const avatarSlice = createSlice({
  name: 'avatar',
  initialState,
  reducers: {
    setPhotoUri(state, action: PayloadAction<string | undefined>) {
      state.photoUri = action.payload;
    },
    setCartoonUrl(state, action: PayloadAction<string | undefined>) {
      state.cartoonUrl = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    resetAvatar(state) {
      state.photoUri = undefined;
      state.cartoonUrl = undefined;
      state.loading = false;
    },
  },
});

export const { setPhotoUri, setCartoonUrl, setLoading, resetAvatar } = avatarSlice.actions;
export default avatarSlice.reducer;