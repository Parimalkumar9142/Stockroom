import { PackageOpen, Pencil, Trash2 } from 'lucide-react';
import type { Product } from '../types';

interface ProductTableProps {
  products: Product[];
  loading?: boolean;
  showCreatedDate?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function ProductTable({
  products,
  loading = false,
  showCreatedDate = true,
  emptyTitle = 'No products found',
  emptyDescription = 'Add your first product to start tracking inventory.',
  onEdit,
  onDelete,
}: ProductTableProps) {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="divide-y divide-slate-100 p-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 py-3.5">
              <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-16 animate-pulse rounded bg-slate-200" />
              <div className="h-6 w-16 animate-pulse rounded-full bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <PackageOpen className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          {emptyTitle}
        </h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          {emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            <tr>
              <th className="px-5 py-3.5">Product Name</th>
              <th className="px-5 py-3.5">SKU</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Price</th>
              <th className="px-5 py-3.5">Quantity</th>
              <th className="px-5 py-3.5">Status</th>
              {showCreatedDate && <th className="px-5 py-3.5">Created Date</th>}
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {products.map((product) => (
              <tr
                key={product.id}
                className="transition-colors hover:bg-slate-50/80"
              >
                <td className="px-5 py-3.5 font-medium text-slate-900">
                  {product.name}
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                  {product.sku || <span className="text-slate-400">—</span>}
                </td>
                <td className="px-5 py-3.5 text-slate-600">
                  {product.category?.name ? (
                    <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {product.category.name}
                    </span>
                  ) : (
                    <span className="text-slate-400">Uncategorized</span>
                  )}
                </td>
                <td className="px-5 py-3.5 font-medium text-slate-900">
                  {formatPrice(product.price)}
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`font-medium ${
                      product.quantity === 0
                        ? 'text-red-600'
                        : product.quantity <= 5
                          ? 'text-amber-600'
                          : 'text-slate-800'
                    }`}
                  >
                    {product.quantity}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      product.is_active
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
                        : 'bg-slate-100 text-slate-600 ring-1 ring-slate-500/20'
                    }`}
                  >
                    {product.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                {showCreatedDate && (
                  <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">
                    {formatDate(product.created_at)}
                  </td>
                )}
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                      title="Edit product"
                      aria-label={`Edit ${product.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(product)}
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                      title="Delete product"
                      aria-label={`Delete ${product.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
