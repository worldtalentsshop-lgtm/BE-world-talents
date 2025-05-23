import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  interactions: [],
  stats: null,
  isLoading: false,
  error: null,
};

const pensationSlice = createSlice({
  name: 'pensation',
  initialState,
  reducers: {
    setInteractions: (state, action) => {
      state.interactions = action.payload;
    },
    setStats: (state, action) => {
      state.stats = action.payload;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setInteractions, setStats, setLoading, setError } = pensationSlice.actions;
export default pensationSlice.reducer;