import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';
import profileReducer from './slices/profileSlice';
import eventReducer from './slices/eventSlice';
import contactReducer from './slices/contactSlice';
import pensationReducer from './slices/pensationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    profile: profileReducer,
    event: eventReducer,
    contact: contactReducer,
    pensation: pensationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

// export type RootState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;
