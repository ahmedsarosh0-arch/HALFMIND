import {
  Bookmark,
  Check,
  ExternalLink,
  GitCompareArrows,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import { ALL_CATEGORIES } from '../data/apps';
import { formatDollar } from '../data/officialPricing';
import type {
  AiApp,
  AppCategory,
  PricingModel,
  SortOption,
  ViewMode,
} from '../types';
import { AppMonogram } from './AppMonogram';

interface DirectorySectionProps {
  apps: AiApp[];
  allAppsCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: AppCategory | 'All';
  onCategoryChange: (cat: AppCategory | 'All') => void;
  selectedPricing: PricingModel | 'All';
  onPricingChange: (pricing: PricingModel | 'All') => void;
  requireApi: boolean;
  onToggleApi: () => void;
  requireOpenSource: boolean;
  onToggleOpenSource: () => void;
  onlyPackages: boolean;
  onTogglePackages: () => void;
  packageCount: number;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  cartIds: string[];
  onAddToCart: (id: string) => void;
  onSelectApp: (appId: string) => void;
  onResetFilters: () => void;
  categoryCounts: Record<string, number>;
}

const PRICING_OPTIONS: Array<PricingModel | 'All'> = [
  'All',
  'Free',
  'Freemium',
  'Paid',
];

export function DirectorySection({
  apps,
  allAppsCount,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedPricing,
  onPricingChange,
  requireApi,
  onToggleApi,
  requireOpenSource,
  onToggleOpenSource,
  onlyPackages,
  onTogglePackages,
  packageCount,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  savedIds,
  onToggleSave,
  compareIds,
  onToggleCompare,
  cartIds,
  onAddToCart,
  onSelectApp,
  onResetFilters,
  categoryCounts,
}: DirectorySectionProps) {
  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'All' ||
    selectedPricing !== 'All' ||
    requireApi ||
    requireOpenSource ||
    onlyPackages;

  return (
    <section
      id="directory"
      aria-labelledby="directory-heading"
      className="bg-white scroll-mt-16"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
        {/* Heading + Inline Results Counter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="directory-heading"
              className="font-display text-3xl font-semibold tracking-tight text-[#0E0E10]"
            >
              AI Apps Directory
            </h2>
            <p className="mt-1 text-sm text-[#5F6168] tabular-nums">
              Showing{' '}
              <span className="font-mono font-medium text-[#0E0E10]">
                {apps.length}
              </span>{' '}
              of{' '}
              <span className="font-mono font-medium text-[#0E0E10]">
                {allAppsCount}
              </span>{' '}
              apps
              {selectedCategory !== 'All' && (
                <>
                  <span aria-hidden="true" className="mx-2 text-[#C8C8C4]">
                    ·
                  </span>
                  <span>{selectedCategory}</span>
                </>
              )}
            </p>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="self-start text-sm font-medium text-[#1D4ED8] underline decoration-[#1D4ED8]/40 underline-offset-4 hover:decoration-[#1D4ED8] sm:self-auto cursor-pointer whitespace-nowrap"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Category Filter Tabs (Interactive Functional Buttons) */}
        <div
          role="tablist"
          aria-label="Filter by category"
          className="no-scrollbar mt-7 flex items-center gap-1.5 overflow-x-auto border-b border-[#E5E5E2] pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'All'}
            onClick={() => onCategoryChange('All')}
            className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
              selectedCategory === 'All'
                ? 'bg-[#0E0E10] text-white'
                : 'text-[#4B4D54] hover:bg-[#F3F3F0] hover:text-[#0E0E10]'
            }`}
          >
            All
            <span
              className={`font-mono text-xs ${
                selectedCategory === 'All' ? 'text-white/75' : 'text-[#8A8D94]'
              }`}
            >
              {allAppsCount}
            </span>
          </button>

          {ALL_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            const count = categoryCounts[category] ?? 0;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onCategoryChange(category)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                  isSelected
                    ? 'bg-[#0E0E10] text-white'
                    : 'text-[#4B4D54] hover:bg-[#F3F3F0] hover:text-[#0E0E10]'
                }`}
              >
                {category}
                <span
                  className={`font-mono text-xs ${
                    isSelected ? 'text-white/75' : 'text-[#8A8D94]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Secondary Toolbar: Inline Search, Pricing, Capabilities, Sort, View Switch */}
        <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            {/* Compact inline search */}
            <div className="relative w-full sm:w-60">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787B82]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter by keyword..."
                aria-label="Filter directory by keyword"
                className="h-9 w-full rounded-md border border-[#D8D8D4] bg-white pr-8 pl-9 text-sm text-[#0E0E10] placeholder:text-[#8A8D94] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear filter text"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#6B6E76] hover:text-[#0E0E10] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Pricing segmented control */}
            <div
              role="group"
              aria-label="Filter by pricing"
              className="inline-flex items-center rounded-md bg-[#F3F3F0] p-0.5"
            >
              {PRICING_OPTIONS.map((option) => {
                const active = selectedPricing === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onPricingChange(option)}
                    className={`h-8 rounded px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-[#0E0E10] shadow-xs'
                        : 'text-[#5F6168] hover:text-[#0E0E10]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {/* Capability toggle buttons */}
            <button
              type="button"
              aria-pressed={requireApi}
              onClick={onToggleApi}
              className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                requireApi
                  ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1E3A8A]'
                  : 'border-[#D8D8D4] bg-white text-[#4B4D54] hover:border-[#B8B8B2] hover:text-[#0E0E10]'
              }`}
            >
              {requireApi && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              API available
            </button>

            <button
              type="button"
              aria-pressed={requireOpenSource}
              onClick={onToggleOpenSource}
              className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                requireOpenSource
                  ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1E3A8A]'
                  : 'border-[#D8D8D4] bg-white text-[#4B4D54] hover:border-[#B8B8B2] hover:text-[#0E0E10]'
              }`}
            >
              {requireOpenSource && (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Open source
            </button>

            <button
              type="button"
              aria-pressed={onlyPackages}
              onClick={onTogglePackages}
              className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                onlyPackages
                  ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1E3A8A]'
                  : 'border-[#D8D8D4] bg-white text-[#4B4D54] hover:border-[#B8B8B2] hover:text-[#0E0E10]'
              }`}
            >
              {onlyPackages && (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Price list ({packageCount})
            </button>
          </div>

          {/* Sort + View toggle */}
          <div className="flex items-center gap-3 self-start lg:self-auto">
            <label className="flex items-center gap-2 text-xs text-[#5F6168]">
              <span className="whitespace-nowrap">Sort</span>
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="h-9 rounded-md border border-[#D8D8D4] bg-white px-2.5 text-xs font-medium text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 cursor-pointer"
              >
                <option value="featured">Featured order</option>
                <option value="name-asc">Name (A–Z)</option>
                <option value="price-asc">Lowest starting price</option>
                <option value="newest">Newest founded</option>
              </select>
            </label>

            <div
              role="group"
              aria-label="View layout"
              className="inline-flex items-center rounded-md bg-[#F3F3F0] p-0.5"
            >
              <button
                type="button"
                aria-label="Card grid view"
                aria-pressed={viewMode === 'grid'}
                onClick={() => onViewModeChange('grid')}
                className={`inline-flex h-8 items-center gap-1.5 rounded px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#0E0E10] shadow-xs'
                    : 'text-[#5F6168] hover:text-[#0E0E10]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                Grid
              </button>
              <button
                type="button"
                aria-label="Index table view"
                aria-pressed={viewMode === 'table'}
                onClick={() => onViewModeChange('table')}
                className={`inline-flex h-8 items-center gap-1.5 rounded px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white text-[#0E0E10] shadow-xs'
                    : 'text-[#5F6168] hover:text-[#0E0E10]'
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                Table
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {apps.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-[#E5E5E2] bg-[#FAF9F7] px-6 py-16 text-center">
            <p className="font-display text-lg font-semibold text-[#0E0E10]">
              No matching AI apps found
            </p>
            <p className="mt-2 max-w-md text-sm text-[#5F6168]">
              Try broadening your search keyword or clearing one of the active
              pricing or capability filters.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-6 rounded-md bg-[#0E0E10] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* Grid View — Clean single-elevation typographic cards, zero pill clutter */
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {apps.map((app) => {
              const isSaved = savedIds.includes(app.id);
              const isCompared = compareIds.includes(app.id);
              const compareDisabled = !isCompared && compareIds.length >= 4;

              return (
                <article
                  key={app.id}
                  className="group flex flex-col rounded-xl border border-[#E5E5E2] bg-white p-6 transition-colors duration-150 hover:border-[#C2C2BC]"
                >
                  {/* Header: Monogram + Name/Maker */}
                  <div className="flex items-start justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectApp(app.id)}
                      className="flex min-w-0 items-center gap-3.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                    >
                      <AppMonogram
                        initials={app.initials}
                        tone={app.accentTone}
                        website={app.website}
                        name={app.name}
                      />
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-semibold tracking-tight text-[#0E0E10] transition-colors group-hover:text-[#1D4ED8]">
                          {app.name}
                        </h3>
                        <p className="truncate text-xs text-[#6B6E76]">
                          {app.maker}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      aria-label={
                        isSaved
                          ? `Remove ${app.name} from saved list`
                          : `Save ${app.name}`
                      }
                      aria-pressed={isSaved}
                      onClick={() => onToggleSave(app.id)}
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-[#EEF2FF] text-[#1D4ED8]'
                          : 'text-[#8A8D94] hover:bg-[#F3F3F0] hover:text-[#0E0E10]'
                      }`}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={isSaved ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  {/* Quiet unboxed metadata line */}
                  <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5F6168]">
                    <span>{app.category}</span>
                    <span aria-hidden="true" className="text-[#C8C8C4]">
                      ·
                    </span>
                    <span>{app.pricingModel}</span>
                    {app.hasApi && (
                      <>
                        <span aria-hidden="true" className="text-[#C8C8C4]">
                          ·
                        </span>
                        <span>API</span>
                      </>
                    )}
                    {app.isOpenSource && (
                      <>
                        <span aria-hidden="true" className="text-[#C8C8C4]">
                          ·
                        </span>
                        <span>Open source</span>
                      </>
                    )}
                    {app.isCatalogPackage && app.billingPeriod && (
                      <>
                        <span aria-hidden="true" className="text-[#C8C8C4]">
                          ·
                        </span>
                        <span className="text-[#1D4ED8]">PKR list</span>
                      </>
                    )}
                    {app.plans && app.plans.length > 0 && (
                      <>
                        <span aria-hidden="true" className="text-[#C8C8C4]">
                          ·
                        </span>
                        <span className="tabular-nums">
                          {app.plans.length} plans
                        </span>
                      </>
                    )}
                    {app.isUserSubmitted && (
                      <>
                        <span aria-hidden="true" className="text-[#C8C8C4]">
                          ·
                        </span>
                        <span className="text-[#1D4ED8]">Added by you</span>
                      </>
                    )}
                  </p>

                  {/* Concise tagline */}
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#3D3F45]">
                    {app.tagline}
                  </p>

                  {/* Available tier names preview */}
                  {app.plans && app.plans.length > 0 && (
                    <p className="mt-2.5 truncate text-[11px] text-[#6B6E76]">
                      <span className="font-medium text-[#4B4D54]">Plans:</span>{' '}
                      {app.plans.map((p) => p.name).join(' · ')}
                    </p>
                  )}

                  {/* Footer action bar */}
                  <div className="mt-auto pt-5">
                    <div className="flex items-center justify-between gap-3 border-t border-[#F0F0EC] pt-4">
                      <div className="flex flex-col leading-tight">
                        <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums whitespace-nowrap">
                          {app.startingPriceLabel}
                        </span>
                        {typeof app.officialPriceUsd === 'number' &&
                          app.officialPriceUsd > 0 && (
                            <span className="mt-0.5 font-mono text-[11px] text-[#787B82] line-through tabular-nums whitespace-nowrap">
                              {formatDollar(app.officialPriceUsd)}/mo
                            </span>
                          )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={compareDisabled}
                          onClick={() => onToggleCompare(app.id)}
                          title={
                            compareDisabled
                              ? 'Maximum of 4 apps can be compared at once'
                              : isCompared
                                ? 'Remove from comparison'
                                : 'Add to comparison'
                          }
                          className={`inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            isCompared
                              ? 'bg-[#EEF2FF] text-[#1D4ED8]'
                              : 'text-[#5F6168] hover:bg-[#F3F3F0] hover:text-[#0E0E10]'
                          }`}
                        >
                          <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                          {isCompared ? 'Comparing' : 'Compare'}
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectApp(app.id)}
                          className="inline-flex h-8 items-center rounded-md border border-[#E0E0DC] bg-white px-2.5 text-xs font-medium text-[#0E0E10] whitespace-nowrap transition-colors hover:border-[#0E0E10] cursor-pointer"
                        >
                          {app.plans && app.plans.length > 0 ? 'Plans' : 'Details'}
                        </button>

                        {typeof app.halfPriceUsd === 'number' &&
                          app.halfPriceUsd > 0 && (
                            <button
                              type="button"
                              onClick={() => onAddToCart(app.id)}
                              className={`inline-flex h-8 items-center rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                cartIds.includes(app.id)
                                  ? 'bg-[#EEF2FF] text-[#1D4ED8]'
                                  : 'bg-[#0E0E10] text-white hover:bg-[#1D4ED8]'
                              }`}
                            >
                              {cartIds.includes(app.id) ? 'In cart' : 'Buy'}
                            </button>
                          )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* High-Density Index Table View */
          <div className="mt-8 overflow-x-auto rounded-xl border border-[#E5E5E2]">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5E5E2] bg-[#FAF9F7] text-xs font-medium text-[#5F6168]">
                  <th className="py-3 pl-4 pr-3 font-medium">App</th>
                  <th className="px-3 py-3 font-medium">Category</th>
                  <th className="px-3 py-3 font-medium">Plan</th>
                  <th className="px-3 py-3 font-medium text-right">Official</th>
                  <th className="px-3 py-3 font-medium text-right">50% Price</th>
                  <th className="px-3 py-3 font-medium text-right">Founded</th>
                  <th className="py-3 pl-3 pr-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFEC] bg-white text-sm">
                {apps.map((app) => {
                  const isSaved = savedIds.includes(app.id);
                  const isCompared = compareIds.includes(app.id);
                  const compareDisabled = !isCompared && compareIds.length >= 4;

                  return (
                    <tr
                      key={app.id}
                      className="h-[54px] transition-colors hover:bg-[#FAF9F7]"
                    >
                      <td className="py-2.5 pl-4 pr-3">
                        <button
                          type="button"
                          onClick={() => onSelectApp(app.id)}
                          className="flex items-center gap-3 text-left cursor-pointer group"
                        >
                          <AppMonogram
                            initials={app.initials}
                            tone={app.accentTone}
                            size="sm"
                            website={app.website}
                            name={app.name}
                          />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#0E0E10] group-hover:text-[#1D4ED8]">
                              {app.name}
                            </p>
                            <p className="truncate text-xs text-[#6B6E76]">
                              {app.maker}
                            </p>
                          </div>
                        </button>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-[#4B4D54] whitespace-nowrap">
                        {app.category}
                      </td>
                      <td className="max-w-[200px] truncate px-3 py-2.5 text-xs text-[#5F6168] tabular-nums">
                        {app.officialPlanName ?? app.pricingModel}
                        {app.plans && app.plans.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onSelectApp(app.id)}
                            className="ml-1.5 text-[#1D4ED8] hover:underline cursor-pointer"
                          >
                            ({app.plans.length})
                          </button>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs text-[#6B6E76] tabular-nums whitespace-nowrap">
                        {typeof app.officialPriceUsd === 'number' &&
                        app.officialPriceUsd > 0 ? (
                          <span className="line-through">
                            {formatDollar(app.officialPriceUsd)}/mo
                          </span>
                        ) : app.officialPriceUsd === 0 ? (
                          'Free'
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums whitespace-nowrap">
                        {app.startingPriceLabel}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs text-[#5F6168] tabular-nums whitespace-nowrap">
                        {app.founded}
                      </td>
                      <td className="py-2.5 pl-3 pr-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={compareDisabled}
                            onClick={() => onToggleCompare(app.id)}
                            aria-label={`Compare ${app.name}`}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                              isCompared
                                ? 'bg-[#EEF2FF] text-[#1D4ED8]'
                                : 'text-[#6B6E76] hover:bg-[#EFEFEC] hover:text-[#0E0E10]'
                            }`}
                          >
                            <GitCompareArrows className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleSave(app.id)}
                            aria-label={
                              isSaved
                                ? `Unsave ${app.name}`
                                : `Save ${app.name}`
                            }
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                              isSaved
                                ? 'bg-[#EEF2FF] text-[#1D4ED8]'
                                : 'text-[#6B6E76] hover:bg-[#EFEFEC] hover:text-[#0E0E10]'
                            }`}
                          >
                            <Bookmark
                              className="h-4 w-4"
                              fill={isSaved ? 'currentColor' : 'none'}
                            />
                          </button>
                          <a
                            href={app.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${app.name} website`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#6B6E76] transition-colors hover:bg-[#EFEFEC] hover:text-[#0E0E10]"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
