import { Fragment, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import { ALL_CATEGORIES } from '../data/apps';
import { formatDollar } from '../data/officialPricing';
import { safeCsvCell } from '../utils/payment';
import type { AiApp, AppCategory } from '../types';
import { AppMonogram } from './AppMonogram';

type PriceSort =
  | 'savings-desc'
  | 'half-asc'
  | 'official-desc'
  | 'name-asc';

interface PricingComparePageProps {
  apps: AiApp[];
  cartIds: string[];
  cartPlanIds: string[];
  onAddToCart: (id: string, planId?: string) => void;
  onSelectApp: (id: string) => void;
}

export function PricingComparePage({
  apps,
  cartIds,
  cartPlanIds,
  onAddToCart,
  onSelectApp,
}: PricingComparePageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<AppCategory | 'All'>('All');
  const [onlyPaid, setOnlyPaid] = useState(false);
  const [onlyWithCatalog, setOnlyWithCatalog] = useState(false);
  const [sortBy, setSortBy] = useState<PriceSort>('savings-desc');
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  const totalPlanCount = useMemo(
    () => apps.reduce((sum, app) => sum + (app.plans?.length ?? 0), 0),
    [apps]
  );

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const paidWithOfficial = useMemo(
    () =>
      apps.filter(
        (app) =>
          typeof app.officialPriceUsd === 'number' && app.officialPriceUsd > 0
      ),
    [apps]
  );

  const avgOfficial = useMemo(() => {
    if (paidWithOfficial.length === 0) return 0;
    const total = paidWithOfficial.reduce(
      (sum, app) => sum + (app.officialPriceUsd ?? 0),
      0
    );
    return total / paidWithOfficial.length;
  }, [paidWithOfficial]);

  const avgHalf = avgOfficial / 2;

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = apps.filter((app) => {
      if (category !== 'All' && app.category !== category) return false;
      if (
        onlyPaid &&
        !(typeof app.officialPriceUsd === 'number' && app.officialPriceUsd > 0)
      ) {
        return false;
      }
      if (onlyWithCatalog && typeof app.catalogRateUsd !== 'number') {
        return false;
      }
      if (!q) return true;
      return `${app.name} ${app.maker} ${app.category} ${app.officialPlanName ?? ''}`
        .toLowerCase()
        .includes(q);
    });

    const sorted = [...list];
    if (sortBy === 'savings-desc') {
      sorted.sort((a, b) => {
        const sa =
          typeof a.officialPriceUsd === 'number' &&
          typeof a.halfPriceUsd === 'number'
            ? a.officialPriceUsd - a.halfPriceUsd
            : -1;
        const sb =
          typeof b.officialPriceUsd === 'number' &&
          typeof b.halfPriceUsd === 'number'
            ? b.officialPriceUsd - b.halfPriceUsd
            : -1;
        if (sb !== sa) return sb - sa;
        return a.name.localeCompare(b.name);
      });
    } else if (sortBy === 'half-asc') {
      sorted.sort((a, b) => {
        const ha =
          typeof a.halfPriceUsd === 'number'
            ? a.halfPriceUsd
            : Number.POSITIVE_INFINITY;
        const hb =
          typeof b.halfPriceUsd === 'number'
            ? b.halfPriceUsd
            : Number.POSITIVE_INFINITY;
        if (ha !== hb) return ha - hb;
        return a.name.localeCompare(b.name);
      });
    } else if (sortBy === 'official-desc') {
      sorted.sort((a, b) => {
        const oa =
          typeof a.officialPriceUsd === 'number' ? a.officialPriceUsd : -1;
        const ob =
          typeof b.officialPriceUsd === 'number' ? b.officialPriceUsd : -1;
        if (ob !== oa) return ob - oa;
        return a.name.localeCompare(b.name);
      });
    } else {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }, [apps, search, category, onlyPaid, onlyWithCatalog, sortBy]);

  const handleExportCsv = () => {
    const headers = [
      'App',
      'Maker',
      'Category',
      'Plan',
      'Billing Note',
      'Official Price (USD/mo)',
      'Half Price (50% USD/mo)',
      'Savings (USD/mo)',
      'Catalog 2x PKR->USD',
      'Website',
    ];
    const rows = filteredRows.flatMap((app) => {
      const catUsd =
        typeof app.catalogRateUsd === 'number'
          ? app.catalogRateUsd.toFixed(2)
          : '';
      const planList = app.plans ?? [];
      if (planList.length === 0) {
        const off =
          typeof app.officialPriceUsd === 'number'
            ? app.officialPriceUsd.toFixed(2)
            : 'Usage-based';
        const half =
          typeof app.halfPriceUsd === 'number'
            ? app.halfPriceUsd.toFixed(2)
            : 'Usage-based';
        const save =
          typeof app.officialPriceUsd === 'number' &&
          typeof app.halfPriceUsd === 'number'
            ? (app.officialPriceUsd - app.halfPriceUsd).toFixed(2)
            : '';
        return [
          [
            app.name,
            app.maker,
            app.category,
            app.officialPlanName ?? 'Standard',
            app.officialPriceNote ?? '',
            off,
            half,
            save,
            catUsd,
            app.website,
          ],
        ];
      }
      return planList.map((plan) => {
        const off =
          typeof plan.officialMonthlyUsd === 'number'
            ? plan.officialMonthlyUsd.toFixed(2)
            : 'Usage-based';
        const half =
          typeof plan.halfMonthlyUsd === 'number'
            ? plan.halfMonthlyUsd.toFixed(2)
            : 'Usage-based';
        const save =
          typeof plan.officialMonthlyUsd === 'number' &&
          typeof plan.halfMonthlyUsd === 'number'
            ? (plan.officialMonthlyUsd - plan.halfMonthlyUsd).toFixed(2)
            : '';
        return [
          app.name,
          app.maker,
          app.category,
          plan.name,
          plan.billingNote,
          off,
          half,
          save,
          catUsd,
          app.website,
        ];
      });
    });
    const csv = [headers, ...rows]
      .map((row) => row.map(safeCsvCell).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'halfmind-all-plans-50-percent.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#5F6168]">
            Full Catalog Price Comparison
          </p>
          <h1
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0E0E10] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Official app prices vs. listed 50% rates.
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#4B4D54]">
            Every product and plan in HalfMind is compared against its stated
            monthly official price and listed at exactly half (50% off). Items
            from your uploaded PKR price list also show their converted 2× USD
            rate side by side.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-md border border-[#D8D8D4] bg-white px-4 text-sm font-medium text-[#0E0E10] transition-colors hover:border-[#0E0E10] sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export pricing CSV
        </button>
      </div>

      {/* 4-column hairline summary metrics */}
      <dl className="mt-8 grid grid-cols-2 border-y border-[#E5E5E2] py-6 sm:grid-cols-4 sm:gap-8">
        <div className="pb-4 sm:pb-0">
          <dt className="text-xs text-[#5F6168]">Products compared</dt>
          <dd className="mt-1 font-mono text-2xl font-medium text-[#0E0E10] tabular-nums">
            {apps.length}
          </dd>
        </div>
        <div className="pb-4 sm:pb-0">
          <dt className="text-xs text-[#5F6168]">Avg official monthly</dt>
          <dd className="mt-1 font-mono text-2xl font-medium text-[#5F6168] tabular-nums">
            {formatDollar(avgOfficial)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#5F6168]">Avg 50% listed rate</dt>
          <dd className="mt-1 font-mono text-2xl font-medium text-[#1D4ED8] tabular-nums">
            {formatDollar(avgHalf)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#5F6168]">Total plans listed</dt>
          <dd className="mt-1 font-mono text-2xl font-medium text-[#0E0E10] tabular-nums">
            {totalPlanCount}
          </dd>
        </div>
      </dl>

      {/* Toolbar */}
      <div className="mt-7 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787B82]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product or plan..."
              aria-label="Search pricing comparison"
              className="h-9 w-full rounded-md border border-[#D8D8D4] bg-white pr-8 pl-9 text-sm text-[#0E0E10] placeholder:text-[#8A8D94] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-[#6B6E76] hover:text-[#0E0E10] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as AppCategory | 'All')}
            aria-label="Filter by category"
            className="h-9 rounded-md border border-[#D8D8D4] bg-white px-3 text-xs font-medium text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none cursor-pointer"
          >
            <option value="All">All categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            type="button"
            aria-pressed={onlyPaid}
            onClick={() => setOnlyPaid((p) => !p)}
            className={`inline-flex h-9 items-center rounded-md border px-3 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
              onlyPaid
                ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1E3A8A]'
                : 'border-[#D8D8D4] bg-white text-[#4B4D54] hover:border-[#B8B8B2]'
            }`}
          >
            Paid plans only
          </button>

          <button
            type="button"
            aria-pressed={onlyWithCatalog}
            onClick={() => setOnlyWithCatalog((p) => !p)}
            className={`inline-flex h-9 items-center rounded-md border px-3 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
              onlyWithCatalog
                ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1E3A8A]'
                : 'border-[#D8D8D4] bg-white text-[#4B4D54] hover:border-[#B8B8B2]'
            }`}
          >
            Has PKR list rate
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs text-[#5F6168] self-start lg:self-auto">
          <span className="whitespace-nowrap">Sort by</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as PriceSort)}
            className="h-9 rounded-md border border-[#D8D8D4] bg-white px-2.5 text-xs font-medium text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none cursor-pointer"
          >
            <option value="savings-desc">Biggest savings (50%)</option>
            <option value="half-asc">Lowest 50% price</option>
            <option value="official-desc">Highest official price</option>
            <option value="name-asc">Name (A–Z)</option>
          </select>
        </label>
      </div>

      {/* Results count */}
      <p className="mt-4 text-xs text-[#5F6168] tabular-nums">
        Showing <span className="font-mono font-medium text-[#0E0E10]">{filteredRows.length}</span>{' '}
        of {apps.length} products
      </p>

      {/* Comparison Table */}
      <div className="mt-3 overflow-x-auto rounded-xl border border-[#E5E5E2]">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E5E5E2] bg-[#FAF9F7] text-xs font-medium text-[#5F6168]">
              <th className="py-3 pl-4 pr-3 font-medium">Product</th>
              <th className="px-3 py-3 font-medium">Category</th>
              <th className="px-3 py-3 font-medium">Official plan</th>
              <th className="px-3 py-3 font-medium text-right">Official price</th>
              <th className="px-3 py-3 font-medium text-right">Half price (50%)</th>
              <th className="px-3 py-3 font-medium text-right">Savings</th>
              <th className="px-3 py-3 font-medium text-right">2× PKR→USD</th>
              <th className="py-3 pl-3 pr-4 font-medium text-right">Open</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEFEC] bg-white text-sm">
            {filteredRows.map((app) => {
              const hasNumericOfficial =
                typeof app.officialPriceUsd === 'number' &&
                app.officialPriceUsd > 0;
              const isFree = app.officialPriceUsd === 0;
              const hasCatalog = typeof app.catalogRateUsd === 'number';
              const catalogUnderHalf =
                hasCatalog &&
                typeof app.halfPriceUsd === 'number' &&
                app.halfPriceUsd > 0 &&
                app.catalogRateUsd! < app.halfPriceUsd;
              const planList = app.plans ?? [];
              const isExpanded = expandedIds.includes(app.id);

              return (
                <Fragment key={app.id}>
                  <tr className="h-[54px] transition-colors hover:bg-[#FAF9F7]">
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
                    <td className="px-3 py-2.5 text-xs text-[#4B4D54]">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[#0E0E10]">
                          {app.officialPlanName ?? 'Standard'}
                        </span>
                        {planList.length > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleExpand(app.id)}
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#1D4ED8] hover:underline whitespace-nowrap cursor-pointer tabular-nums"
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {planList.length} plans
                          </button>
                        )}
                      </div>
                      {app.officialPriceNote && (
                        <span className="block max-w-[210px] truncate text-[11px] text-[#787B82]">
                          {app.officialPriceNote}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs text-[#6B6E76] tabular-nums whitespace-nowrap">
                      {hasNumericOfficial ? (
                        <span className="line-through">
                          {formatDollar(app.officialPriceUsd!)}/mo
                        </span>
                      ) : isFree ? (
                        'Free'
                      ) : (
                        'Usage-based'
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums whitespace-nowrap">
                      {hasNumericOfficial
                        ? `${formatDollar(app.halfPriceUsd!)}/mo`
                        : isFree
                          ? 'Free'
                          : 'Usage-based'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs text-[#0E0E10] tabular-nums whitespace-nowrap">
                      {hasNumericOfficial
                        ? `−${formatDollar(app.officialPriceUsd! - app.halfPriceUsd!)}`
                        : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {hasCatalog ? (
                        <div>
                          <span
                            className={
                              catalogUnderHalf
                                ? 'font-medium text-[#15803D]'
                                : 'text-[#4B4D54]'
                            }
                          >
                            {formatDollar(app.catalogRateUsd!)}
                          </span>
                          <span className="block text-[10px] text-[#787B82]">
                            {catalogUnderHalf
                              ? 'Lower than 50%'
                              : 'Above 50% rate'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#9CA0A6]">—</span>
                      )}
                    </td>
                    <td className="py-2.5 pl-3 pr-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {hasNumericOfficial && (
                          <button
                            type="button"
                            onClick={() => onAddToCart(app.id)}
                            className={`inline-flex h-8 items-center rounded-md px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                              cartIds.includes(app.id)
                                ? 'bg-[#EEF2FF] text-[#1D4ED8]'
                                : 'bg-[#0E0E10] text-white hover:bg-[#1D4ED8]'
                            }`}
                          >
                            {cartIds.includes(app.id) ? 'In cart' : 'Buy'}
                          </button>
                        )}
                        <a
                          href={app.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${app.name} official pricing page`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#6B6E76] transition-colors hover:bg-[#EFEFEC] hover:text-[#0E0E10]"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                    </td>
                  </tr>

                  {isExpanded && planList.length > 0 && (
                    <tr className="bg-[#FAF9F7]">
                      <td colSpan={8} className="px-4 py-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          {planList.map((plan) => {
                            const isPaid =
                              typeof plan.halfMonthlyUsd === 'number' &&
                              plan.halfMonthlyUsd > 0;
                            const planFree = plan.officialMonthlyUsd === 0;
                            const inCartPlan = cartPlanIds.includes(plan.id);

                            return (
                              <div
                                key={plan.id}
                                className="flex flex-col rounded-lg border border-[#E5E5E2] bg-white p-3.5"
                              >
                                <div className="flex items-baseline justify-between gap-2">
                                  <p className="text-xs font-semibold text-[#0E0E10]">
                                    {plan.name}
                                    {plan.recommended && (
                                      <span className="ml-1 font-medium text-[#1D4ED8]">
                                        · Popular
                                      </span>
                                    )}
                                  </p>
                                  <span className="text-[10px] text-[#787B82] whitespace-nowrap">
                                    {plan.billingNote}
                                  </span>
                                </div>

                                <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                                  {isPaid ? (
                                    <>
                                      <span className="font-mono text-sm font-semibold text-[#1D4ED8]">
                                        {formatDollar(plan.halfMonthlyUsd!)}/mo
                                      </span>
                                      {typeof plan.officialMonthlyUsd ===
                                        'number' && (
                                        <span className="font-mono text-[11px] text-[#787B82] line-through">
                                          {formatDollar(plan.officialMonthlyUsd)}
                                        </span>
                                      )}
                                    </>
                                  ) : planFree ? (
                                    <span className="font-mono text-sm font-semibold text-[#0E0E10]">
                                      Free
                                    </span>
                                  ) : (
                                    <span className="font-mono text-xs font-medium text-[#0E0E10]">
                                      Usage-based
                                    </span>
                                  )}
                                </div>

                                <ul className="mt-2 space-y-1 text-[11px] text-[#4B4D54]">
                                  {plan.features.map((feat) => (
                                    <li key={feat} className="truncate">
                                      · {feat}
                                    </li>
                                  ))}
                                </ul>

                                <div className="mt-auto pt-3">
                                  {isPaid ? (
                                    <button
                                      type="button"
                                      onClick={() => onAddToCart(app.id, plan.id)}
                                      className={`inline-flex h-7 w-full items-center justify-center rounded text-[11px] font-medium cursor-pointer transition-colors ${
                                        inCartPlan
                                          ? 'bg-[#EEF2FF] text-[#1D4ED8]'
                                          : 'bg-[#0E0E10] text-white hover:bg-[#1D4ED8]'
                                      }`}
                                    >
                                      {inCartPlan
                                        ? 'In cart · Add another'
                                        : `Buy ${plan.name}`}
                                    </button>
                                  ) : (
                                    <a
                                      href={app.website}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex h-7 w-full items-center justify-center rounded border border-[#D8D8D4] bg-white text-[11px] font-medium text-[#0E0E10] hover:border-[#0E0E10]"
                                    >
                                      {planFree ? 'Open free tier' : 'View pricing'}
                                    </a>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
