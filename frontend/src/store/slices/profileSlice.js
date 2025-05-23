import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentProfile: null,
  profiles: [],
  isLoading: false,
  error: null,
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    setCurrentProfile: (state, action) => {
      state.currentProfile = action.payload;
    },
    setProfiles: (state, action) => {
      state.profiles = action.payload;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setCurrentProfile, setProfiles, setLoading, setError } = profileSlice.actions;
export default profileSlice.reducer;