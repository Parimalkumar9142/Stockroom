import { AlertCircle, Plus, RefreshCw, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DashboardLayout } from '../components/DashboardLayout';
import { ProductModal } from '../components/ProductModal';
import { ProductTable } from '../components/ProductTable';
import { useAuth } from '../context/AuthContext';
import { getCategories } from '../lib/categories';
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '../lib/products';
import type { Category, Product, ProductFormValues } from '../types';

export function Products() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') ?? '');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);

  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [productsData, categoriesData] = await Promise.all([
        getProducts(),
        getCategories(),
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load products.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    Promise.all([getProducts(), getCategories()])
      .then(([productsData, categoriesData]) => {
        if (!active) return;
        setProducts(productsData);
        setCategories(categoriesData);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : 'Failed to load products.';
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Filter products by search text (name or SKU), category, and active status
  const query = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      (product.sku && product.sku.toLowerCase().includes(query));

    const matchesCategory =
      categoryFilter === 'all' ||
      (categoryFilter === 'uncategorized'
        ? !product.category_id
        : product.category_id === categoryFilter);

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' ? product.is_active : !product.is_active);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  function openAddModal() {
    setEditingProduct(null);
    setModalOpen(true);
  }

  function openEditModal(product: Product) {
    setEditingProduct(product);
    setModalOpen(true);
  }

  async function handleSaveProduct(values: ProductFormValues) {
    if (!user) return;
    setSaving(true);
    try {
      if (editingProduct) {
        const updated = await updateProduct(editingProduct.id, values);
        setProducts((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        toast.success('Product updated successfully');
      } else {
        const created = await createProduct(user.id, values);
        setProducts((prev) => [created, ...prev]);
        toast.success('Product added successfully');
      }
      setModalOpen(false);
      setEditingProduct(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to save product.';
      toast.error(message);
      throw err;
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingProduct) return;
    setDeleting(true);
    try {
      await deleteProduct(deletingProduct.id);
      setProducts((prev) =>
        prev.filter((item) => item.id !== deletingProduct.id)
      );
      toast.success(`Deleted "${deletingProduct.name}"`);
      setDeletingProduct(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete product.';
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  }

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    categoryFilter !== 'all' ||
    statusFilter !== 'all';

  return (
    <DashboardLayout
      title="Products"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Product Inventory
            </h2>
            <p className="text-sm text-slate-500">
              Manage your products, SKUs, pricing, and stock quantities.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            + Add Product
          </button>
        </div>

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-xs ring-1 ring-red-200 hover:bg-red-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product name or SKU..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="uncategorized">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')
              }
              aria-label="Filter by status"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                  setStatusFilter('all');
                }}
                className="rounded-xl px-3 py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        <ProductTable
          products={filteredProducts}
          loading={loading}
          showCreatedDate
          emptyTitle={
            hasActiveFilters ? 'No matching products' : 'No products yet'
          }
          emptyDescription={
            hasActiveFilters
              ? 'Try adjusting your search or filter criteria.'
              : 'Click "+ Add Product" to add your first item to Stockroom.'
          }
          onEdit={openEditModal}
          onDelete={(product) => setDeletingProduct(product)}
        />
      </div>

      <ProductModal
        key={editingProduct?.id ?? (modalOpen ? 'new' : 'closed')}
        open={modalOpen}
        product={editingProduct}
        categories={categories}
        submitting={saving}
        onSave={handleSaveProduct}
        onClose={() => {
          setModalOpen(false);
          setEditingProduct(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        title="Delete Product"
        description={`Are you sure you want to delete "${deletingProduct?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Product"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingProduct(null)}
      />
    </DashboardLayout>
  );
}
