import { createSlice } from '@reduxjs/toolkit';

const bookingSlice = createSlice({
  name: 'bookings',
  initialState: {
    myBookings: [],
    currentBooking: null,
    loading: false,
    error: null,
  },
  reducers: {
    setBookings: (state, action) => { state.myBookings = action.payload; },
    setCurrentBooking: (state, action) => { state.currentBooking = action.payload; },
    setLoading: (state, action) => { state.loading = action.payload; },
    setError: (state, action) => { state.error = action.payload; },
  },
});

export const { setBookings, setCurrentBooking, setLoading, setError } = bookingSlice.actions;
export default bookingSlice.reducer;
