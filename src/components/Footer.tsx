import { ALL_CATEGORIES } from '../data/apps';
import type { ActivePage, AppCategory } from '../types';

interface FooterProps {
  onNavigate: (page: ActivePage) => void;
  onSelectCategory: (cat: AppCategory) => void;
  onOpenSubmit: () => void;
  hasUserApps: boolean;
  onResetUserApps: () => void;
}

export function Footer({
  onNavigate,
  onSelectCategory,
  onOpenSubmit,
  hasUserApps,
  onResetUserApps,
}: FooterProps) {
  return (
    <footer className="border-t border-[#E5E5E2] bg-[#FAF9F7]">
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-lg font-semibold tracking-tight text-[#0E0E10]">
              HalfMind
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#5F6168]">
              An independent index of AI software across voice, video, avatars,
              image design, music, research, and software engineering.
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-[#0E0E10]">Categories</p>
            <ul className="mt-3 grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-[#5F6168]">
              {ALL_CATEGORIES.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    className="text-left transition-colors hover:text-[#1D4ED8] cursor-pointer"
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-[#0E0E10]">Directory</p>
            <ul className="mt-3 space-y-2 text-sm text-[#5F6168]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('pricing')}
                  className="hover:text-[#1D4ED8] cursor-pointer"
                >
                  Price Comparison (50% Off)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="hover:text-[#1D4ED8] cursor-pointer"
                >
                  Orders & Payoneer Link
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('collections')}
                  className="hover:text-[#1D4ED8] cursor-pointer"
                >
                  Curated Collections
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('compare')}
                  className="hover:text-[#1D4ED8] cursor-pointer"
                >
                  Compare Apps
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('saved')}
                  className="hover:text-[#1D4ED8] cursor-pointer"
                >
                  Saved Library
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#1D4ED8] cursor-pointer"
                >
                  About HalfMind
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSubmit}
                  className="hover:text-[#1D4ED8] cursor-pointer"
                >
                  Submit an App
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#E5E5E2] pt-6 text-xs text-[#6B6E76] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} HalfMind. Pricing and plans change
            frequently; verify current terms on each vendor’s official site.
          </p>
          {hasUserApps && (
            <button
              type="button"
              onClick={onResetUserApps}
              className="self-start font-medium text-[#5F6168] underline underline-offset-4 hover:text-[#0E0E10] sm:self-auto cursor-pointer"
            >
              Remove custom submissions
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
