import { GitCompareArrows, X } from 'lucide-react';
import type { AiApp } from '../types';

interface CompareTrayProps {
  apps: AiApp[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onOpenCompare: () => void;
}

export function CompareTray({
  apps,
  onRemove,
  onClear,
  onOpenCompare,
}: CompareTrayProps) {
  if (apps.length === 0) return null;

  return (
    <div
      aria-label="Comparison selection bar"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#D8D8D4] bg-white/95 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <div className="no-scrollbar flex min-w-0 items-center gap-3 overflow-x-auto">
          <span className="text-xs font-medium text-[#5F6168] whitespace-nowrap tabular-nums">
            Compare ({apps.length}/4):
          </span>
          <div className="flex items-center gap-2">
            {apps.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => onRemove(app.id)}
                className="inline-flex h-7 items-center gap-1 rounded bg-[#F3F3F0] px-2.5 text-xs font-medium text-[#0E0E10] whitespace-nowrap hover:bg-[#E5E5E0] cursor-pointer"
              >
                {app.name}
                <X className="h-3 w-3 text-[#6B6E76]" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium text-[#5F6168] hover:text-[#0E0E10] whitespace-nowrap cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onOpenCompare}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#1D4ED8] px-3.5 text-xs font-medium text-white whitespace-nowrap hover:bg-[#1E40AF] cursor-pointer"
          >
            <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
            Compare now
          </button>
        </div>
      </div>
    </div>
  );
}
