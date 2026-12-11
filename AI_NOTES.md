# AI Development Notes

## AI Tools Used
- **Antigravity AI Assistant** for helping scaffold the React + TypeScript + Tailwind CSS frontend, write the Supabase SQL migration, and structure the CRUD data layer.

## Useful Prompts Used
- *"Create a Supabase SQL migration with `categories` and `products` tables, non-negative price/quantity checks, automatic `updated_at` trigger, and Row Level Security policies so each user only sees their own data."*
- *"Build a clean React modal form for adding and editing products with validation for empty names, negative prices, and duplicate SKUs."*
- *"Explain how `ON DELETE SET NULL` works when deleting a category so products are not accidentally deleted."*

## Mistakes Discovered & Fixed
1. **App crashing when `.env.local` is missing**:
   - Initially, calling `createClient(import.meta.env.VITE_SUPABASE_URL, ...)` directly would fail if someone cloned the repo without setting `.env.local`.
   - **Fix**: Added an `isSupabaseConfigured` check in `src/lib/supabase.ts` so the app loads cleanly and displays a helpful setup banner instead of a blank screen.
2. **Modal state staying stale when switching between Edit and Add**:
   - Keeping form state in `useEffect` caused extra renders and lint warnings.
   - **Fix**: Passed a `key` prop to `ProductModal` and `CategoryModal` so React resets the form state cleanly whenever a different product/category is opened.
3. **Unclear database error messages**:
   - Raw PostgreSQL errors like `duplicate key value violates unique constraint` are confusing for shop owners.
   - **Fix**: Added `getProductErrorMessage` and `getCategoryErrorMessage` in `src/lib/products.ts` and `src/lib/categories.ts` to catch error code `23505` (duplicate) and `23514` (check constraint) and show plain-English messages.

## Code Manually Reviewed & Adjusted
- Simplified the data fetching in `Dashboard.tsx`, `Products.tsx`, and `Categories.tsx` to use standard `async` functions and `useEffect` without extra `useCallback`/`useMemo` wrappers, making the components easier to read and explain in an interview.
