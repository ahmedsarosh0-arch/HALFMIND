import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  GitCompareArrows,
  Search,
  X,
} from 'lucide-react';
import { CATEGORY_HUBS, getHubBySlug, type CategoryHubConfig } from '../data/categoryHubs';
import { formatDollar } from '../data/officialPricing';
import type { AiApp } from '../types';
import { AppMonogram } from './AppMonogram';

interface CategoryLandingPageProps {
  hub: CategoryHubConfig;
  allApps: AiApp[];
  savedIds: string[];
  compareIds: string[];
  cartIds: string[];
  onSwitchHub: (slug: string) => void;
  onBackHome: () => void;
  onSelectApp: (appId: string) => void;
  onToggleSave: (appId: string) => void;
  onToggleCompare: (appId: string) => void;
  onCompareStack: (appIds: string[]) => void;
  onAddToCart: (appId: string, planId?: string) => void;
}

type HubSort = 'featured' | 'price-asc' | 'name-asc';

export function CategoryLandingPage({
  hub,
  allApps,
  savedIds,
  compareIds,
  cartIds,
  onSwitchHub,
  onBackHome,
  onSelectApp,
  onToggleSave,
  onToggleCompare,
  onCompareStack,
  onAddToCart,
}: CategoryLandingPageProps) {
  const [search, setSearch] = useState('');
  const [onlyFreeTier, setOnlyFreeTier] = useState(false);
  const [onlyApi, setOnlyApi] = useState(false);
  const [sortBy, setSortBy] = useState<HubSort>('featured');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const hubApps = useMemo(
    () => allApps.filter((app) => app.category === hub.category),
    [allApps, hub.category]
  );

  const totalPlans = useMemo(
    () => hubApps.reduce((sum, app) => sum + (app.plans?.length ?? 0), 0),
    [hubApps]
  );

  const freeTierCount = useMemo(
    () => hubApps.filter((app) => app.hasFreeTier).length,
    [hubApps]
  );

  const lowestPaidHalf = useMemo(() => {
    const prices = hubApps
      .map((a) => a.halfPriceUsd)
      .filter((p): p is number => typeof p === 'number' && p > 0);
    return prices.length > 0 ? Math.min(...prices) : null;
  }, [hubApps]);

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = hubApps.filter((app) => {
      if (onlyFreeTier && !app.hasFreeTier) return false;
      if (onlyApi && !app.hasApi) return false;
      if (!q) return true;
      return `${app.name} ${app.maker} ${app.tagline} ${app.description} ${app.bestFor.join(' ')}`
        .toLowerCase()
        .includes(q);
    });

    const sorted = [...list];
    if (sortBy === 'featured') {
      sorted.sort((a, b) => {
        const ai = hub.featuredIds.indexOf(a.id);
        const bi = hub.featuredIds.indexOf(b.id);
        if (ai !== -1 && bi !== -1) return ai - bi;
        if (ai !== -1) return -1;
        if (bi !== -1) return 1;
        const ra = a.featuredRank ?? 999;
        const rb = b.featuredRank ?? 999;
        if (ra !== rb) return ra - rb;
        return a.name.localeCompare(b.name);
      });
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => {
        const pa =
          typeof a.halfPriceUsd === 'number'
            ? a.halfPriceUsd
            : Number.POSITIVE_INFINITY;
        const pb =
          typeof b.halfPriceUsd === 'number'
            ? b.halfPriceUsd
            : Number.POSITIVE_INFINITY;
        if (pa !== pb) return pa - pb;
        return a.name.localeCompare(b.name);
      });
    } else {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }, [hubApps, search, onlyFreeTier, onlyApi, sortBy, hub.featuredIds]);

  const compareIdsForHub = useMemo(() => {
    const ids = hub.featuredIds.filter((id) =>
      hubApps.some((a) => a.id === id)
    );
    if (ids.length >= 2) return ids.slice(0, 4);
    return hubApps.slice(0, 4).map((a) => a.id);
  }, [hub.featuredIds, hubApps]);

  const relatedHubs = useMemo(
    () =>
      hub.relatedSlugs
        .map((s) => getHubBySlug(s))
        .filter((h): h is CategoryHubConfig => Boolean(h)),
    [hub.relatedSlugs]
  );

  const hasHeroImage = Boolean(hub.imageSrc) && !heroImgFailed;

  return (
    <div className="bg-white">
      {/* Sub-navigation across all landing pages */}
      <div className="border-b border-[#E5E5E2] bg-[#FAF9F7]">
        <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-5 py-2.5 sm:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#5F6168] hover:text-[#0E0E10] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All apps
          </button>
          <span aria-hidden="true" className="text-[#D4D4D0]">
            |
          </span>
          <nav
            aria-label="Category landing pages"
            className="no-scrollbar flex items-center gap-1 overflow-x-auto"
          >
            {CATEGORY_HUBS.map((item) => {
              const active = item.slug === hub.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setOnlyFreeTier(false);
                    setOnlyApi(false);
                    setHeroImgFailed(false);
                    onSwitchHub(item.slug);
                  }}
                  className={`h-7 rounded px-2.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0E0E10] text-white'
                      : 'text-[#5F6168] hover:bg-[#EFEFEC] hover:text-[#0E0E10]'
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Dedicated Landing Page Hero */}
      <section className="border-b border-[#E5E5E2] bg-white">
        <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-14">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-wide text-[#5F6168]">
                {hub.eyebrow}
              </p>
              <h1
                className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-semibold tracking-tight text-[#0E0E10]"
                style={{ textWrap: 'balance' }}
              >
                {hub.headline}
              </h1>
              <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[#4B4D54]">
                {hub.lead}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {compareIdsForHub.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => onCompareStack(compareIdsForHub)}
                    className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1D4ED8] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] cursor-pointer whitespace-nowrap"
                  >
                    <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                    Compare top {compareIdsForHub.length} {hub.shortLabel.toLowerCase()} apps
                  </button>
                )}
                <a
                  href="#hub-apps"
                  className="inline-flex h-10 items-center rounded-md border border-[#D8D8D4] bg-white px-4 text-sm font-medium text-[#0E0E10] hover:border-[#0E0E10] whitespace-nowrap"
                >
                  Browse {hubApps.length} apps &amp; {totalPlans} plans
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              {hasHeroImage ? (
                <div className="overflow-hidden rounded-xl border border-[#E5E5E2] bg-[#F4F4F2] aspect-[4/3]">
                  <img
                    src={hub.imageSrc}
                    alt={hub.imageAlt ?? `${hub.category} showcase`}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-[#E5E5E2] bg-[#FAF9F7] p-6">
                  <p className="text-xs font-medium text-[#5F6168]">
                    Top {hub.shortLabel} picks
                  </p>
                  <div className="mt-4 divide-y divide-[#EAEAE6]">
                    {filteredApps.slice(0, 4).map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => onSelectApp(app.id)}
                        className="flex w-full items-center justify-between gap-3 py-3 text-left cursor-pointer group"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <AppMonogram
                            initials={app.initials}
                            tone={app.accentTone}
                            size="sm"
                            website={app.website}
                            name={app.name}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#0E0E10] group-hover:text-[#1D4ED8]">
                              {app.name}
                            </p>
                            <p className="truncate text-xs text-[#6B6E76]">
                              {app.officialPlanName ?? app.pricingModel}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                          {app.startingPriceLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Hairline summary metrics */}
          <dl className="mt-10 grid grid-cols-2 border-t border-[#E5E5E2] pt-6 sm:grid-cols-4 sm:gap-8 tabular-nums">
            <div className="pb-4 sm:pb-0">
              <dt className="text-xs text-[#5F6168]">Apps in hub</dt>
              <dd className="mt-1 font-mono text-2xl font-medium text-[#0E0E10]">
                {hubApps.length}
              </dd>
            </div>
            <div className="pb-4 sm:pb-0">
              <dt className="text-xs text-[#5F6168]">Plans available</dt>
              <dd className="mt-1 font-mono text-2xl font-medium text-[#0E0E10]">
                {totalPlans}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5F6168]">With free tier</dt>
              <dd className="mt-1 font-mono text-2xl font-medium text-[#0E0E10]">
                {freeTierCount}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5F6168]">Paid plans from</dt>
              <dd className="mt-1 font-mono text-2xl font-medium text-[#1D4ED8]">
                {lowestPaidHalf !== null ? `${formatDollar(lowestPaidHalf)}/mo` : 'Free'}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Quick Category Buying Guide */}
      <section className="border-b border-[#E5E5E2] bg-[#FAF9F7]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-6 px-5 py-9 sm:px-8 md:grid-cols-3">
          {hub.highlights.map((tip) => (
            <div key={tip.title} className="space-y-1.5">
              <h2 className="text-sm font-semibold text-[#0E0E10]">
                {tip.title}
              </h2>
              <p className="text-sm leading-relaxed text-[#4B4D54]">
                {tip.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Apps & Plans Grid */}
      <section
        id="hub-apps"
        className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16 scroll-mt-16"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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
                placeholder={`Filter ${hub.shortLabel.toLowerCase()} apps...`}
                aria-label={`Filter ${hub.category} apps`}
                className="h-9 w-full rounded-md border border-[#D8D8D4] bg-white pr-8 pl-9 text-sm text-[#0E0E10] placeholder:text-[#8A8D94] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear filter"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-[#6B6E76] hover:text-[#0E0E10] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              aria-pressed={onlyFreeTier}
              onClick={() => setOnlyFreeTier((p) => !p)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium cursor-pointer transition-colors ${
                onlyFreeTier
                  ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1E3A8A]'
                  : 'border-[#D8D8D4] bg-white text-[#4B4D54] hover:border-[#B8B8B2]'
              }`}
            >
              {onlyFreeTier && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              Free tier
            </button>

            <button
              type="button"
              aria-pressed={onlyApi}
              onClick={() => setOnlyApi((p) => !p)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium cursor-pointer transition-colors ${
                onlyApi
                  ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1E3A8A]'
                  : 'border-[#D8D8D4] bg-white text-[#4B4D54] hover:border-[#B8B8B2]'
              }`}
            >
              {onlyApi && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              API available
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#5F6168] self-start lg:self-auto">
            <span>Sort</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as HubSort)}
              className="h-9 rounded-md border border-[#D8D8D4] bg-white px-2.5 text-xs font-medium text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none cursor-pointer"
            >
              <option value="featured">Recommended order</option>
              <option value="price-asc">Lowest 50% price</option>
              <option value="name-asc">Name (A–Z)</option>
            </select>
          </label>
        </div>

        <p className="mt-4 text-xs text-[#5F6168] tabular-nums">
          Showing{' '}
          <span className="font-mono font-medium text-[#0E0E10]">
            {filteredApps.length}
          </span>{' '}
          of {hubApps.length} {hub.shortLabel.toLowerCase()} apps
        </p>

        {filteredApps.length === 0 ? (
          <div className="mt-6 rounded-xl border border-[#E5E5E2] bg-[#FAF9F7] px-6 py-14 text-center">
            <p className="font-display text-lg font-semibold text-[#0E0E10]">
              No matching apps in {hub.category}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setOnlyFreeTier(false);
                setOnlyApi(false);
              }}
              className="mt-4 rounded-md bg-[#0E0E10] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredApps.map((app) => {
              const isSaved = savedIds.includes(app.id);
              const isCompared = compareIds.includes(app.id);
              const compareDisabled = !isCompared && compareIds.length >= 4;
              const plans = app.plans ?? [];

              return (
                <article
                  key={app.id}
                  className="flex flex-col rounded-xl border border-[#E5E5E2] bg-white p-6 transition-colors hover:border-[#C2C2BC]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectApp(app.id)}
                      className="flex min-w-0 items-center gap-3.5 text-left cursor-pointer group"
                    >
                      <AppMonogram
                        initials={app.initials}
                        tone={app.accentTone}
                        size="md"
                        website={app.website}
                        name={app.name}
                      />
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-semibold text-[#0E0E10] group-hover:text-[#1D4ED8]">
                          {app.name}
                        </h3>
                        <p className="truncate text-xs text-[#6B6E76]">
                          {app.maker} · {app.pricingModel}
                          {app.hasApi ? ' · API' : ''}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      aria-label={isSaved ? `Unsave ${app.name}` : `Save ${app.name}`}
                      onClick={() => onToggleSave(app.id)}
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md cursor-pointer transition-colors ${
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

                  <p className="mt-3 text-sm leading-relaxed text-[#3D3F45]">
                    {app.tagline}
                  </p>

                  {/* Mini inline plan ladder */}
                  {plans.length > 0 && (
                    <div className="mt-4 divide-y divide-[#F0F0EC] rounded-lg border border-[#ECECE8] bg-[#FAF9F7] px-3.5">
                      {plans.slice(0, 4).map((plan) => {
                        const isPaid =
                          typeof plan.halfMonthlyUsd === 'number' &&
                          plan.halfMonthlyUsd > 0;
                        return (
                          <div
                            key={plan.id}
                            className="flex items-center justify-between gap-3 py-2 text-xs"
                          >
                            <span className="truncate font-medium text-[#0E0E10]">
                              {plan.name}
                              {plan.recommended && (
                                <span className="ml-1.5 font-normal text-[#1D4ED8]">
                                  Popular
                                </span>
                              )}
                            </span>
                            <div className="flex shrink-0 items-center gap-2 tabular-nums">
                              {isPaid ? (
                                <>
                                  {typeof plan.officialMonthlyUsd === 'number' && (
                                    <span className="font-mono text-[11px] text-[#787B82] line-through">
                                      {formatDollar(plan.officialMonthlyUsd)}
                                    </span>
                                  )}
                                  <span className="font-mono font-semibold text-[#1D4ED8]">
                                    {formatDollar(plan.halfMonthlyUsd!)}/mo
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onAddToCart(app.id, plan.id)}
                                    className="rounded px-2 py-0.5 text-[11px] font-medium bg-[#0E0E10] text-white hover:bg-[#1D4ED8] cursor-pointer"
                                  >
                                    Add
                                  </button>
                                </>
                              ) : (
                                <span className="font-mono text-[#4B4D54]">
                                  {plan.officialMonthlyUsd === 0 ? 'Free' : 'Usage'}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#6B6E76]">
                      Best for: {app.bestFor.slice(0, 2).join(' · ')}
                    </span>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        disabled={compareDisabled}
                        onClick={() => onToggleCompare(app.id)}
                        className={`inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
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
                        className="inline-flex h-8 items-center rounded-md border border-[#D8D8D4] bg-white px-3 text-xs font-medium text-[#0E0E10] hover:border-[#0E0E10] cursor-pointer"
                      >
                        All plans
                      </button>

                      {cartIds.includes(app.id) && (
                        <span className="text-[11px] font-medium text-[#1D4ED8]">
                          In cart
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Related Landing Pages */}
      {relatedHubs.length > 0 && (
        <section className="border-t border-[#E5E5E2] bg-[#FAF9F7]">
          <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8">
            <h2 className="font-display text-xl font-semibold text-[#0E0E10]">
              Explore related landing pages
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedHubs.map((rel) => {
                const count = allApps.filter((a) => a.category === rel.category).length;
                return (
                  <button
                    key={rel.slug}
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setOnlyFreeTier(false);
                      setOnlyApi(false);
                      setHeroImgFailed(false);
                      onSwitchHub(rel.slug);
                    }}
                    className="group flex flex-col rounded-xl border border-[#E5E5E2] bg-white p-5 text-left transition-colors hover:border-[#1D4ED8] cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-[#0E0E10] group-hover:text-[#1D4ED8]">
                        {rel.category}
                      </h3>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[#8A8D94] group-hover:text-[#1D4ED8]"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5F6168]">
                      {rel.headline}
                    </p>
                    <p className="mt-auto pt-3 font-mono text-[11px] text-[#0E0E10] tabular-nums">
                      {count} apps indexed
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
