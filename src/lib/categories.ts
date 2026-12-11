import type { Category } from '../types';
import { assertSupabaseConfigured, supabase } from './supabase';

// Convert PostgreSQL error codes into friendly messages for the user
function getCategoryErrorMessage(error: { code?: string; message: string }): Error {
  if (error.code === '23505') {
    return new Error('A category with this name already exists.');
  }
  if (error.code === '23514') {
    return new Error('Category name cannot be empty.');
  }
  return new Error(error.message || 'Something went wrong with categories.');
}

// Fetch all categories belonging to the logged-in user (RLS filters by owner_id automatically)
export async function getCategories(): Promise<Category[]> {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from('categories')
    .select('id, owner_id, name, created_at')
    .order('name', { ascending: true });

  if (error) {
    throw getCategoryErrorMessage(error);
  }

  return (data ?? []) as Category[];
}

// Create a new category
export async function createCategory(ownerId: string, name: string): Promise<Category> {
  assertSupabaseConfigured();

  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new Error('Category name cannot be empty.');
  }

  const { data, error } = await supabase
    .from('categories')
    .insert({
      owner_id: ownerId,
      name: trimmedName,
    })
    .select('id, owner_id, name, created_at')
    .single();

  if (error) {
    throw getCategoryErrorMessage(error);
  }

  return data as Category;
}

// Rename an existing category
export async function updateCategory(id: string, name: string): Promise<Category> {
  assertSupabaseConfigured();

  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new Error('Category name cannot be empty.');
  }

  const { data, error } = await supabase
    .from('categories')
    .update({ name: trimmedName })
    .eq('id', id)
    .select('id, owner_id, name, created_at')
    .single();

  if (error) {
    throw getCategoryErrorMessage(error);
  }

  return data as Category;
}

// Delete a category (associated products will have category_id set to NULL by the database)
export async function deleteCategory(id: string): Promise<void> {
  assertSupabaseConfigured();

  const { error } = await supabase.from('categories').delete().eq('id', id);

  if (error) {
    throw getCategoryErrorMessage(error);
  }
}
