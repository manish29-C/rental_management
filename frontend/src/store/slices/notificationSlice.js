import { createSlice } from '@reduxjs/toolkit';

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: [],
    unreadCount: 0,
    loading: false,
  },
  reducers: {
    setNotifications: (state, action) => { state.items = action.payload; },
    setUnreadCount: (state, action) => { state.unreadCount = action.payload; },
    decrementUnread: (state) => { state.unreadCount = Math.max(0, state.unreadCount - 1); },
    clearAllUnread: (state) => { state.unreadCount = 0; },
  },
});

export const { setNotifications, setUnreadCount, decrementUnread, clearAllUnread } = notificationSlice.actions;
export default notificationSlice.reducer;
