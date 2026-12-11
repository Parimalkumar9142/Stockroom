export interface Category {
  id: string;
  owner_id: string;
  name: string;
  created_at: string;
}

export interface Product {
  id: string;
  owner_id: string;
  category_id: string | null;
  name: string;
  sku: string | null;
  price: number;
  quantity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  category?: {
    id: string;
    name: string;
  } | null;
}

export interface ProductFormValues {
  name: string;
  sku: string;
  price: number;
  quantity: number;
  category_id: string | null;
  is_active: boolean;
}

export interface CategoryFormValues {
  name: string;
}

export interface DashboardStats {
  totalProducts: number;
  totalCategories: number;
  totalStockQuantity: number;
  activeProducts: number;
}
