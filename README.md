# Stockroom — Inventory Management System

Stockroom is a full-stack inventory management web application built for shop owners to manage products, categories, stock levels, and pricing. It is powered by React, TypeScript, Tailwind CSS, and Supabase (PostgreSQL + Auth + Row Level Security).

## Features

- **Authentication**: Email & password Sign Up, Login, session persistence, protected routes, and password visibility toggle via Supabase Auth.
- **Live Dashboard**: Dynamic KPI cards (Total Products, Total Categories, Total Stock Quantity, Active Products) and a Recent Products table with quick edit/delete actions.
- **Products Management**: Full CRUD with modal forms, SKU uniqueness per user, non-negative price/quantity validation, category assignment, active/inactive status toggle, search by name or SKU, and category/status filters.
- **Categories Management**: Create, rename, and delete categories with duplicate-name protection. Deleting a category preserves its products by setting `category_id` to `NULL` (`ON DELETE SET NULL`).
- **Settings**: Displays user profile details, registered email, account ID, and session logout.
- **Security**: Strict Row Level Security (RLS) on both `categories` and `products` tables so users can only access and modify their own records (`owner_id = auth.uid()`).

## Technology Stack

- **Frontend**: React 19, Vite, TypeScript
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Routing**: React Router v7
- **Notifications**: React Hot Toast
- **Backend & Database**: Supabase (PostgreSQL, Auth, `@supabase/supabase-js` v2)

## Project Structure

```text
src/
  components/
    CategoryModal.tsx
    ConfirmDialog.tsx
    DashboardLayout.tsx
    Logo.tsx
    Navbar.tsx
    ProductModal.tsx
    ProductTable.tsx
    ProtectedRoute.tsx
    Sidebar.tsx
    StatCard.tsx
  context/
    AuthContext.tsx
  lib/
    categories.ts
    products.ts
    supabase.ts
  pages/
    Categories.tsx
    Dashboard.tsx
    Login.tsx
    Products.tsx
    Settings.tsx
    Signup.tsx
  types/
    index.ts
  App.tsx
  index.css
  main.tsx
supabase/
  migrations/
    001_init.sql
```

## Installation & Local Setup

### 1. Install Dependencies

```bash
npm install
```

Key dependencies installed:
- `@supabase/supabase-js`
- `react-router-dom`
- `lucide-react`
- `react-hot-toast`
- `tailwindcss` & `@tailwindcss/vite`

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> **Note**: Never commit `.env.local` or expose your `service_role` key in frontend code. Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are used on the client.

### 3. Run the Database Migration

In your Supabase Dashboard:
1. Open **SQL Editor**.
2. Copy the contents of `supabase/migrations/001_init.sql`.
3. Run the SQL script. This creates:
   - `public.categories` and `public.products` tables
   - Primary keys, foreign keys (`ON DELETE SET NULL` for `products.category_id`), and `CHECK` constraints
   - Partial unique index on `(owner_id, sku)` when SKU is provided
   - Automatic `updated_at` trigger on `products`
   - Row Level Security (RLS) policies for `SELECT`, `INSERT`, `UPDATE`, and `DELETE`

### 4. Run the Application Locally

```bash
npm run dev
```

Build for production and type-check:

```bash
npm run build
```

## Completed Features

- Complete React + TypeScript + Tailwind CSS UI
- Supabase Auth integration (`Login`, `Signup`, `AuthContext`, `ProtectedRoute`)
- Supabase data layer (`src/lib/products.ts`, `src/lib/categories.ts`)
- Database schema & RLS migration (`supabase/migrations/001_init.sql`)
- Loading skeletons, empty states, error banners with retry, toast notifications, and delete confirmation dialogs

## Known Limitations / Notes

- **Live Supabase Connection**: This repository does not include live Supabase credentials in `.env.local`. You must connect your own Supabase project and run `supabase/migrations/001_init.sql` before signing up or managing data.
- **Email Confirmation**: If your Supabase project has email confirmation enabled, newly registered users must confirm their email before signing in.
