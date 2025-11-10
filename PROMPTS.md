AI Usage SummaryI used Grok (xAI) sparingly for this project, focusing on Redux setup and error handling. Total prompts: 3. AI generated ~30% of code; I customized/merged the rest.

1. Redux Slice SetupPrompt: "Create a Redux slice for anime search with createAsyncThunk for Jikan API, debounce support, and TypeScript types. Include Anime interface."
Context: Core state management (query, results, pagination, loading).
Outcome: animeSlice.ts with searchAnime thunk, initialState, and reducers. Manually added AbortSignal for cancels.

2. Error Handling in SearchPrompt: "Fix 'rejected' message in Redux thunk: Handle axios cancels, rate limits (429), and empty results. Reset totalPages on no data."
Context: API errors during debounced search/pagination.
Outcome: Updated rejected reducer to ignore cancels; friendly messages for 429; totalPages = 0 on empty. Applied to SearchPage render conditions.

3. TypeScript Fixes for SlicePrompt: "Fix 'PayloadAction' type-only import error in animeSlice.ts for verbatimModuleSyntax."
Context: Compilation issues in Redux slice.
Outcome: import type { PayloadAction } fix. Ensured no any types.

This targeted AI use resolved key blockers quickly. No other features (e.g., UI, routing) used AI.