import {
  AlertCircle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  FolderTree,
  Package,
  RefreshCw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DashboardLayout } from '../components/DashboardLayout';
import { ProductModal } from '../components/ProductModal';
import { ProductTable } from '../components/ProductTable';
import { StatCard } from '../components/StatCard';
import { getCategories } from '../lib/categories';
import {
  deleteProduct,
  getDashboardStats,
  getRecentProducts,
  updateProduct,
} from '../lib/products';
import type {
  Category,
  DashboardStats,
  Product,
  ProductFormValues,
} from '../types';

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalCategories: 0,
    totalStockQuantity: 0,
    activeProducts: 0,
  });
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);

  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchDashboardData() {
    const [statsData, recentData, categoriesData] = await Promise.all([
      getDashboardStats(),
      getRecentProducts(5),
      getCategories(),
    ]);
    setStats(statsData);
    setRecentProducts(recentData);
    setCategories(categoriesData);
  }

  async function loadDashboard() {
    setLoading(true);
    setError(null);
    try {
      await fetchDashboardData();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load dashboard data.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    Promise.all([
      getDashboardStats(),
      getRecentProducts(5),
      getCategories(),
    ])
      .then(([statsData, recentData, categoriesData]) => {
        if (!active) return;
        setStats(statsData);
        setRecentProducts(recentData);
        setCategories(categoriesData);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : 'Failed to load dashboard data.';
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSaveProduct(values: ProductFormValues) {
    if (!editingProduct) return;
    setSaving(true);
    try {
      await updateProduct(editingProduct.id, values);
      toast.success('Product updated successfully');
      setEditingProduct(null);
      await loadDashboard();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to update product.';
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
      toast.success(`Deleted "${deletingProduct.name}"`);
      setDeletingProduct(null);
      await loadDashboard();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete product.';
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <DashboardLayout title="Dashboard">
      <div className="mx-auto max-w-7xl space-y-6">
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-xs ring-1 ring-red-200 hover:bg-red-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Products"
            value={stats.totalProducts}
            icon={Package}
            accent="indigo"
            loading={loading}
          />
          <StatCard
            title="Total Categories"
            value={stats.totalCategories}
            icon={FolderTree}
            accent="blue"
            loading={loading}
          />
          <StatCard
            title="Total Stock Quantity"
            value={stats.totalStockQuantity.toLocaleString()}
            icon={Boxes}
            accent="amber"
            loading={loading}
          />
          <StatCard
            title="Active Products"
            value={stats.activeProducts}
            icon={CheckCircle2}
            accent="emerald"
            loading={loading}
          />
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Recent Products
              </h2>
              <p className="text-sm text-slate-500">
                Latest items added to your inventory.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-indigo-600"
            >
              View All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ProductTable
            products={recentProducts}
            loading={loading}
            showCreatedDate={false}
            emptyTitle="No products yet"
            emptyDescription="Head over to the Products page to add your first inventory item."
            onEdit={(product) => setEditingProduct(product)}
            onDelete={(product) => setDeletingProduct(product)}
          />
        </section>
      </div>

      <ProductModal
        key={editingProduct?.id ?? 'closed'}
        open={Boolean(editingProduct)}
        product={editingProduct}
        categories={categories}
        submitting={saving}
        onSave={handleSaveProduct}
        onClose={() => setEditingProduct(null)}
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
