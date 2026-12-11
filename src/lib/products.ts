import type { DashboardStats, Product, ProductFormValues } from '../types';
import { assertSupabaseConfigured, supabase } from './supabase';

// Convert PostgreSQL error codes into clear messages for the UI
function getProductErrorMessage(error: { code?: string; message: string }): Error {
  if (error.code === '23505') {
    return new Error('A product with this SKU already exists.');
  }
  if (error.code === '23514') {
    return new Error('Product name cannot be empty, and price/quantity cannot be negative.');
  }
  return new Error(error.message || 'Something went wrong with products.');
}

// Basic validation before sending data to Supabase
function validateProduct(values: ProductFormValues): void {
  if (!values.name.trim()) {
    throw new Error('Product name cannot be empty.');
  }
  if (Number.isNaN(values.price) || values.price < 0) {
    throw new Error('Price cannot be negative.');
  }
  if (!Number.isInteger(values.quantity) || values.quantity < 0) {
    throw new Error('Quantity must be 0 or greater.');
  }
}

// Fetch all products for the logged-in user, including their category name
export async function getProducts(): Promise<Product[]> {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(id, name)')
    .order('created_at', { ascending: false });

  if (error) {
    throw getProductErrorMessage(error);
  }

  return (data ?? []).map((item) => ({
    ...item,
    price: Number(item.price),
  })) as Product[];
}

// Fetch the most recently added products for the Dashboard
export async function getRecentProducts(limit = 5): Promise<Product[]> {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(id, name)')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw getProductErrorMessage(error);
  }

  return (data ?? []).map((item) => ({
    ...item,
    price: Number(item.price),
  })) as Product[];
}

// Calculate the 4 summary statistics from the user's Supabase records
export async function getDashboardStats(): Promise<DashboardStats> {
  assertSupabaseConfigured();

  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('quantity, is_active');

  if (productsError) {
    throw getProductErrorMessage(productsError);
  }

  const { data: categories, error: categoriesError } = await supabase
    .from('categories')
    .select('id');

  if (categoriesError) {
    throw new Error(categoriesError.message || 'Failed to load categories.');
  }

  const productList = products ?? [];
  const totalProducts = productList.length;
  const totalCategories = (categories ?? []).length;
  const activeProducts = productList.filter((p) => p.is_active).length;
  const totalStockQuantity = productList.reduce((sum, p) => sum + p.quantity, 0);

  return {
    totalProducts,
    totalCategories,
    totalStockQuantity,
    activeProducts,
  };
}

// Add a new product
export async function createProduct(
  ownerId: string,
  values: ProductFormValues
): Promise<Product> {
  assertSupabaseConfigured();
  validateProduct(values);

  // Store empty SKU as null so multiple products can omit SKU without violating unique constraint
  const cleanSku = values.sku.trim() ? values.sku.trim() : null;

  const { data, error } = await supabase
    .from('products')
    .insert({
      owner_id: ownerId,
      name: values.name.trim(),
      sku: cleanSku,
      price: values.price,
      quantity: values.quantity,
      category_id: values.category_id || null,
      is_active: values.is_active,
    })
    .select('*, category:categories(id, name)')
    .single();

  if (error) {
    throw getProductErrorMessage(error);
  }

  return {
    ...data,
    price: Number(data.price),
  } as Product;
}

// Update an existing product
export async function updateProduct(
  id: string,
  values: ProductFormValues
): Promise<Product> {
  assertSupabaseConfigured();
  validateProduct(values);

  const cleanSku = values.sku.trim() ? values.sku.trim() : null;

  const { data, error } = await supabase
    .from('products')
    .update({
      name: values.name.trim(),
      sku: cleanSku,
      price: values.price,
      quantity: values.quantity,
      category_id: values.category_id || null,
      is_active: values.is_active,
    })
    .eq('id', id)
    .select('*, category:categories(id, name)')
    .single();

  if (error) {
    throw getProductErrorMessage(error);
  }

  return {
    ...data,
    price: Number(data.price),
  } as Product;
}

// Delete a product by ID
export async function deleteProduct(id: string): Promise<void> {
  assertSupabaseConfigured();

  const { error } = await supabase.from('products').delete().eq('id', id);

  if (error) {
    throw getProductErrorMessage(error);
  }
}
