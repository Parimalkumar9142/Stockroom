import { LogOut, Menu, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  title: string;
  onOpenMobileMenu: () => void;
  onLogout: () => void;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export function Navbar({
  title,
  onOpenMobileMenu,
  onLogout,
  searchQuery,
  onSearchChange,
}: NavbarProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [localSearch, setLocalSearch] = useState(searchQuery ?? '');

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    'Shop Owner';
  const email = user?.email ?? '';
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    if (onSearchChange) {
      onSearchChange(localSearch);
    } else {
      const q = localSearch.trim();
      navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-slate-900 sm:text-xl">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <form onSubmit={handleSearchSubmit} className="hidden md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={onSearchChange ? (searchQuery ?? '') : localSearch}
              onChange={(e) => {
                if (onSearchChange) {
                  onSearchChange(e.target.value);
                } else {
                  setLocalSearch(e.target.value);
                }
              }}
              placeholder="Search products or SKU..."
              className="w-64 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>
        </form>

        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
            {initials || 'U'}
          </div>
          <div className="hidden flex-col leading-tight sm:flex">
            <span className="text-xs font-semibold text-slate-900">
              {displayName}
            </span>
            {email && (
              <span className="max-w-[150px] truncate text-[11px] text-slate-500">
                {email}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 hover:text-red-600"
          title="Logout"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
