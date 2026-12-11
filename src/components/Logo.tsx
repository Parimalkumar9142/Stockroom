import { Boxes } from 'lucide-react';

interface LogoProps {
  compact?: boolean;
}

export function Logo({ compact = false }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
        <Boxes className="h-5 w-5" />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Stockroom
          </span>
          <span className="text-[11px] font-medium text-slate-500">
            Inventory OS
          </span>
        </div>
      )}
    </div>
  );
}
