/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

export interface Anime {
  mal_id: number;
  title: string;
  title_english?: string | null;
  images?: {
    jpg: {
      image_url: string;
    };
  };
}

interface AnimeState {
  query: string;
  results: Anime[];
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
}

const initialState: AnimeState = {
  query: '',
  results: [],
  page: 1,
  totalPages: 1,
  loading: false,
  error: null,
};

/* ---------- ASYNC THUNK ---------- */
export const searchAnime = createAsyncThunk(
  'anime/search',
  async (
    { query, page, signal }: { query: string; page: number; signal?: AbortSignal },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.get('https://api.jikan.moe/v4/anime', {
        params: { q: query, page, limit: 12, sfw: true },
        signal,
        timeout: 10000,
      });

      return {
        data: response.data.data ?? [],
        pagination: response.data.pagination ?? { last_visible_page: 1 },
      };
    } catch (err: any) {
      
      if (axios.isCancel(err)) {
        return rejectWithValue('cancelled');
      }

      if (err.response?.status === 429) {
        return rejectWithValue('Rate limited – please wait a moment');
      }

      const msg =
        err.response?.data?.message ?? err.message ?? 'Failed to fetch anime';
      return rejectWithValue(msg);
    }
  }
);

/* ---------- SLICE ---------- */
const animeSlice = createSlice({
  name: 'anime',
  initialState,
  reducers: {
    setQuery: (state, action: PayloadAction<string>) => {
      state.query = action.payload;
      state.page = 1;
      state.results = [];
      state.totalPages = 1;  // Or 0 – but API will set it
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      
      .addCase(searchAnime.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      
      .addCase(searchAnime.fulfilled, (state, action) => {
        state.loading = false;
        state.results = action.payload.data;
        if (action.payload.data.length === 0) {
          state.totalPages = 0;
        } else {
          state.totalPages = action.payload.pagination.last_visible_page;
        }
        state.page = action.meta.arg.page;
      })
      
      .addCase(searchAnime.rejected, (state, action) => {
        state.loading = false;

        const payload = action.payload;

        if (payload === 'cancelled') {
          return;
        }

        if (payload === 'Rate limited – please wait a moment') {
          state.error = 'Too many requests. Please slow down.';
          return;
        }

        state.error = typeof payload === 'string' ? payload : 'Failed to load results';
      });
  },
});

export const { setQuery } = animeSlice.actions;
export default animeSlice.reducer;