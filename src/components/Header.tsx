import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ActivePage } from '../types';

interface HeaderProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onOpenCart: () => void;
  cartCount: number;
  compareCount: number;
  savedCount: number;
  ordersCount: number;
}

const NAV_ITEMS: { id: ActivePage; label: string }[] = [
  { id: 'directory', label: 'Directory' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'compare', label: 'Compare' },
  { id: 'saved', label: 'Saved' },
  { id: 'orders', label: 'Orders' },
];

export function Header({
  activePage,
  onNavigate,
  onOpenCart,
  cartCount,
  compareCount,
  savedCount,
  ordersCount,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: ActivePage) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderLabel = (item: { id: ActivePage; label: string }) => {
    if (item.id === 'compare' && compareCount > 0) {
      return `${item.label} (${compareCount})`;
    }
    if (item.id === 'saved' && savedCount > 0) {
      return `${item.label} (${savedCount})`;
    }
    if (item.id === 'orders' && ordersCount > 0) {
      return `${item.label} (${ordersCount})`;
    }
    return item.label;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E5E2] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={() => handleNav('directory')}
          className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-[#0E0E10] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D28D9]"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <defs>
              <linearGradient id="hmLeftBrain" x1="0" y1="0" x2="16" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="#06B6D4" />
                <stop offset="1" stopColor="#2563EB" />
              </linearGradient>
              <linearGradient id="hmRightBrain" x1="16" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7C3AED" />
                <stop offset="1" stopColor="#EC4899" />
              </linearGradient>
            </defs>
            <path
              d="M14.5 6.5C12.2 6.5 10.6 7.8 10.2 9.5C8.3 9.8 7 11.4 7 13.3C7 14.3 7.3 15.1 7.9 15.8C7 16.7 6.5 17.9 6.5 19.3C6.5 21.5 8 23.4 10.2 23.9C10.8 25.4 12.4 26.5 14.5 26.5V6.5Z"
              stroke="url(#hmLeftBrain)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M14.5 12.5H11.5M14.5 18H10.8M11.8 15.2H10.2"
              stroke="url(#hmLeftBrain)"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M17.5 6.5C19.8 6.5 21.4 7.8 21.8 9.5C23.7 9.8 25 11.4 25 13.3C25 14.3 24.7 15.1 24.1 15.8C25 16.7 25.5 17.9 25.5 19.3C25.5 21.5 24 23.4 21.8 23.9C21.2 25.4 19.6 26.5 17.5 26.5V6.5Z"
              fill="url(#hmRightBrain)"
            />
            <path
              d="M17.5 12.5H20.5M17.5 18H21.2M20.2 15.2H21.8"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeOpacity="0.85"
            />
          </svg>
          <span>HalfMind</span>
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5F6168]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D28D9] ${
                  isActive
                    ? 'text-[#0E0E10] after:absolute after:inset-x-0 after:-bottom-[19px] after:h-[2px] after:bg-[#6D28D9]'
                    : 'hover:text-[#0E0E10]'
                }`}
              >
                {renderLabel(item)}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#0E0E10] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 tabular-nums transition-colors duration-150 hover:bg-[#6D28D9] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
          >
            {cartCount > 0 ? `Cart (${cartCount})` : 'Cart'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E5E5E2] text-[#0E0E10] md:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6D28D9]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-[#E5E5E2] bg-white px-5 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex min-h-[44px] items-center justify-between rounded-md px-3 text-left text-sm font-medium tabular-nums transition-colors ${
                    isActive
                      ? 'bg-[#F6F6F4] text-[#0E0E10]'
                      : 'text-[#5F6168] hover:bg-[#F6F6F4] hover:text-[#0E0E10]'
                  }`}
                >
                  {renderLabel(item)}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenCart();
              }}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-md bg-[#0E0E10] px-4 text-sm font-medium text-white tabular-nums hover:bg-[#6D28D9]"
            >
              {cartCount > 0 ? `Cart (${cartCount})` : 'Cart'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
