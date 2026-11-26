import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { propertyService } from '../../services';

export const fetchProperties = createAsyncThunk(
  'properties/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const res = await propertyService.getAll(params);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch properties');
    }
  }
);

export const fetchPropertyById = createAsyncThunk(
  'properties/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const res = await propertyService.getById(id);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch property');
    }
  }
);

const propertySlice = createSlice({
  name: 'properties',
  initialState: {
    items: [],
    currentProperty: null,
    totalPages: 0,
    totalElements: 0,
    currentPage: 0,
    loading: false,
    error: null,
    filters: {
      keyword: '',
      categoryId: null,
      minPrice: null,
      maxPrice: null,
      sortBy: 'createdAt',
      sortDir: 'DESC',
    },
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { keyword: '', categoryId: null, minPrice: null, maxPrice: null, sortBy: 'createdAt', sortDir: 'DESC' };
    },
    clearCurrentProperty: (state) => { state.currentProperty = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProperties.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content;
        state.totalPages = action.payload.totalPages;
        state.totalElements = action.payload.totalElements;
        state.currentPage = action.payload.number;
      })
      .addCase(fetchProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPropertyById.pending, (state) => { state.loading = true; })
      .addCase(fetchPropertyById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProperty = action.payload;
      })
      .addCase(fetchPropertyById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setFilters, clearFilters, clearCurrentProperty } = propertySlice.actions;
export default propertySlice.reducer;
