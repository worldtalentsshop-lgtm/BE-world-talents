import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  contacts: [],
  pendingRequests: [],
  isLoading: false,
  error: null,
};

const contactSlice = createSlice({
  name: 'contact',
  initialState,
  reducers: {
    setContacts: (state, action) => {
      state.contacts = action.payload;
    },
    setPendingRequests: (state, action) => {
      state.pendingRequests = action.payload;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setContacts, setPendingRequests, setLoading, setError } = contactSlice.actions;
export default contactSlice.reducer;