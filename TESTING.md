# Testing & Verification Guide

This document outlines how to verify Row Level Security (RLS), database constraints, and CRUD functionality for **Stockroom**.

> **Environment Status**: No live Supabase credentials were configured in this workspace during local development (`npm run build` and TypeScript checks were run locally). Run the verification steps below after connecting your `.env.local` to a Supabase project and applying `supabase/migrations/001_init.sql`.

---

## 1. Row Level Security (RLS) Testing

Create two test accounts in your Supabase project (via the Sign Up page or Supabase Auth):
- **User A**: `usera@example.com`
- **User B**: `userb@example.com`

### Expected Behavior

Using **only** the `VITE_SUPABASE_ANON_KEY`:
1. **Read isolation**: When signed in as User B, `SELECT * FROM products` and `SELECT * FROM categories` must return **0** of User A's records.
2. **Update isolation**: User B attempting to `UPDATE` User A's product by `id` must affect **0 rows**.
3. **Delete isolation**: User B attempting to `DELETE` User A's product by `id` must affect **0 rows**.
4. **Insert spoofing prevention**: User B attempting to `INSERT` a product with `owner_id = <User A's UUID>` must **fail** with an RLS policy violation (`42501`).
5. **Cross-tenant category reference prevention**: User B attempting to `INSERT` a product with their own `owner_id` but User A's `category_id` must **fail** with an RLS policy violation.

### Verification Script (Node.js)

You can run this quick verification script with Node (`node verify-rls.mjs`) after setting `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`:

```javascript
import { createClient } from '@supabase/supabase-js';

const url = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;

const clientA = createClient(url, anonKey);
const clientB = createClient(url, anonKey);

// 1. Sign in both users
const { data: authA } = await clientA.auth.signInWithPassword({
  email: 'usera@example.com',
  password: 'Password123!',
});
const { data: authB } = await clientB.auth.signInWithPassword({
  email: 'userb@example.com',
  password: 'Password123!',
});

// 2. User A creates a product
const { data: prodA, error: errCreateA } = await clientA
  .from('products')
  .insert({
    owner_id: authA.user.id,
    name: 'User A Private Item',
    sku: 'A-PRIV-01',
    price: 25.0,
    quantity: 10,
  })
  .select()
  .single();
console.log('User A created product:', prodA?.id, errCreateA);

// 3. User B tries to read User A's product
const { data: readByB } = await clientB
  .from('products')
  .select('*')
  .eq('id', prodA.id);
console.log('User B read count (expected 0):', readByB?.length);

// 4. User B tries to update User A's product
const { data: updateByB } = await clientB
  .from('products')
  .update({ name: 'Hacked' })
  .eq('id', prodA.id)
  .select();
console.log('User B update count (expected 0):', updateByB?.length);

// 5. User B tries to delete User A's product
const { data: deleteByB } = await clientB
  .from('products')
  .delete()
  .eq('id', prodA.id)
  .select();
console.log('User B delete count (expected 0):', deleteByB?.length);

// 6. User B tries to insert using User A's owner_id
const { error: spoofErr } = await clientB.from('products').insert({
  owner_id: authA.user.id,
  name: 'Spoofed Item',
  price: 10,
  quantity: 1,
});
console.log('User B spoof insert error (expected RLS error):', spoofErr?.message);
```

---

## 2. Database Constraint Testing

Run these checks against your connected Supabase database:

| Test Case | Expected Database Result | Status |
| :--- | :--- | :--- |
| Insert product with `price = -5` | Rejected by `CHECK (price >= 0)` (`23514`) | Pending live DB |
| Insert product with `quantity = -1` | Rejected by `CHECK (quantity >= 0)` (`23514`) | Pending live DB |
| Insert two products with same `sku` for same user | Rejected by `products_owner_sku_unique` (`23505`) | Pending live DB |
| Insert two products with same `sku` for *different* users | Allowed (scoped per `owner_id`) | Pending live DB |
| Insert two categories with same `name` for same user | Rejected by `categories_owner_name_unique` (`23505`) | Pending live DB |
| Update a product | `updated_at` automatically advances via `trg_products_updated_at` | Pending live DB |

---

## 3. Manual CRUD Testing Checklist

- [ ] **Sign Up & Login**: Register a new account, verify redirect to `/dashboard`, refresh page to confirm session persists.
- [ ] **Add Category**: Create a category (e.g., `Electronics`) and verify it appears immediately.
- [ ] **Duplicate Category**: Attempt to create `Electronics` again and verify the duplicate error message appears.
- [ ] **Rename Category**: Edit `Electronics` to `Consumer Electronics` and verify the table updates.
- [ ] **Add Product**: Click `+ Add Product`, fill in Name, SKU, Price, Quantity, Category, Active status, and save.
- [ ] **Duplicate SKU**: Add another product with the same SKU and verify rejection message.
- [ ] **Search & Filters**: Search by name, search by SKU, filter by category, and filter by Active/Inactive.
- [ ] **Edit Product**: Update price and quantity; verify dashboard stats update dynamically.
- [ ] **Delete Category**: Delete a category that has products; verify the products remain in `/products` with `Uncategorized` (`category_id = NULL`).
- [ ] **Delete Product**: Delete a product via confirmation dialog and verify immediate removal.
- [ ] **Logout**: Click Logout and verify `/dashboard` redirects to `/login`.
