import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ExternalLink,
  GitCompareArrows,
  Trash2,
  X,
} from 'lucide-react';
import type { AiApp, AppPlan } from '../types';
import { PKR_PER_USD } from '../data/catalogPackages';
import { formatDollar } from '../data/officialPricing';
import { AppMonogram } from './AppMonogram';

interface AppDetailDrawerProps {
  app: AiApp | null;
  similarApps: AiApp[];
  isSaved: boolean;
  isCompared: boolean;
  compareFull: boolean;
  inCart: boolean;
  cartPlanIds: string[];
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onAddToCart: (id: string, planId?: string) => void;
  onSelectApp: (id: string) => void;
  onDeleteUserApp: (id: string) => void;
}

export function AppDetailDrawer({
  app,
  similarApps,
  isSaved,
  isCompared,
  compareFull,
  inCart,
  cartPlanIds,
  onClose,
  onToggleSave,
  onToggleCompare,
  onAddToCart,
  onSelectApp,
  onDeleteUserApp,
}: AppDetailDrawerProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  useEffect(() => {
    if (!app) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [app, onClose]);

  const plans: AppPlan[] = useMemo(() => app?.plans ?? [], [app]);

  const defaultPlan = useMemo(() => {
    if (plans.length === 0) return null;
    const recPaid = plans.find(
      (p) =>
        p.recommended &&
        typeof p.halfMonthlyUsd === 'number' &&
        p.halfMonthlyUsd > 0
    );
    if (recPaid) return recPaid;
    const firstPaid = plans.find(
      (p) => typeof p.halfMonthlyUsd === 'number' && p.halfMonthlyUsd > 0
    );
    return firstPaid ?? plans[0];
  }, [plans]);

  useEffect(() => {
    setSelectedPlanId(defaultPlan?.id ?? null);
  }, [app?.id, defaultPlan?.id]);

  if (!app) return null;

  const compareDisabled = !isCompared && compareFull;
  const activePlan =
    plans.find((p) => p.id === selectedPlanId) ?? defaultPlan ?? null;
  const activePlanIsPaid =
    activePlan !== null &&
    typeof activePlan.halfMonthlyUsd === 'number' &&
    activePlan.halfMonthlyUsd > 0;
  const activePlanInCart = activePlan
    ? cartPlanIds.includes(activePlan.id)
    : inCart;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-app-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E5E5E2] bg-white/95 px-6 py-4 backdrop-blur-sm">
          <p className="text-xs font-medium text-[#5F6168]">
            {app.category}
            <span aria-hidden="true" className="mx-2 text-[#C8C8C4]">
              /
            </span>
            {app.maker}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#5F6168] hover:bg-[#F3F3F0] hover:text-[#0E0E10] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 px-6 py-7">
          {/* Identity */}
          <div className="flex items-start gap-4">
            <AppMonogram
              initials={app.initials}
              tone={app.accentTone}
              size="lg"
              website={app.website}
              name={app.name}
            />
            <div className="min-w-0">
              <h2
                id="drawer-app-title"
                className="font-display text-2xl font-semibold tracking-tight text-[#0E0E10]"
              >
                {app.name}
              </h2>
              <p className="mt-1 text-sm text-[#4B4D54]">{app.tagline}</p>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {activePlan && activePlanIsPaid && (
              <button
                type="button"
                onClick={() => onAddToCart(app.id, activePlan.id)}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1D4ED8] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap cursor-pointer tabular-nums"
              >
                {activePlanInCart
                  ? `Add another ${activePlan.name} (${formatDollar(activePlan.halfMonthlyUsd!)})`
                  : `Buy ${activePlan.name} · ${formatDollar(activePlan.halfMonthlyUsd!)}/mo`}
              </button>
            )}
            {!activePlan &&
              typeof app.halfPriceUsd === 'number' &&
              app.halfPriceUsd > 0 && (
                <button
                  type="button"
                  onClick={() => onAddToCart(app.id)}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1D4ED8] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap cursor-pointer tabular-nums"
                >
                  {inCart
                    ? `Add another (${formatDollar(app.halfPriceUsd)})`
                    : `Buy at 50% · ${formatDollar(app.halfPriceUsd)}`}
                </button>
              )}

            <a
              href={app.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#D8D8D4] bg-white px-4 text-sm font-medium text-[#0E0E10] transition-colors hover:border-[#0E0E10] whitespace-nowrap"
            >
              Official site
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => onToggleSave(app.id)}
              className={`inline-flex h-10 items-center gap-1.5 rounded-md border px-3.5 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                isSaved
                  ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1D4ED8]'
                  : 'border-[#D8D8D4] bg-white text-[#0E0E10] hover:border-[#0E0E10]'
              }`}
            >
              <Bookmark
                className="h-4 w-4"
                fill={isSaved ? 'currentColor' : 'none'}
              />
              {isSaved ? 'Saved' : 'Save'}
            </button>

            <button
              type="button"
              disabled={compareDisabled}
              onClick={() => onToggleCompare(app.id)}
              className={`inline-flex h-10 items-center gap-1.5 rounded-md border px-3.5 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                isCompared
                  ? 'border-[#1D4ED8] bg-[#EEF2FF] text-[#1D4ED8]'
                  : 'border-[#D8D8D4] bg-white text-[#0E0E10] hover:border-[#0E0E10]'
              }`}
            >
              <GitCompareArrows className="h-4 w-4" />
              {isCompared ? 'Comparing' : 'Compare'}
            </button>

            {app.isUserSubmitted && (
              <button
                type="button"
                onClick={() => {
                  onDeleteUserApp(app.id);
                  onClose();
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#F1D0D0] bg-white px-3 text-sm font-medium text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </button>
            )}
          </div>

          {/* Overview */}
          <div className="mt-8 border-t border-[#ECECE8] pt-6">
            <h3 className="text-sm font-semibold text-[#0E0E10]">Overview</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#3D3F45]">
              {app.description}
            </p>
          </div>

          {/* Subscription Plans */}
          {plans.length > 0 && (
            <div className="mt-7 border-t border-[#ECECE8] pt-6">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#0E0E10]">
                  Plans ({plans.length})
                </h3>
                <p className="text-xs text-[#5F6168]">
                  Paid tiers listed at 50% off official monthly rates
                </p>
              </div>

              <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {plans.map((plan) => {
                  const isSelected = activePlan?.id === plan.id;
                  const isPaid =
                    typeof plan.halfMonthlyUsd === 'number' &&
                    plan.halfMonthlyUsd > 0;
                  const isFree = plan.officialMonthlyUsd === 0;
                  const planInCart = cartPlanIds.includes(plan.id);

                  return (
                    <div
                      key={plan.id}
                      onClick={() => setSelectedPlanId(plan.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedPlanId(plan.id);
                        }
                      }}
                      className={`flex flex-col rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#1D4ED8] bg-[#F7F9FF]'
                          : 'border-[#E5E5E2] bg-white hover:border-[#C2C2BC]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-sm font-semibold text-[#0E0E10]">
                            <span className="truncate">{plan.name}</span>
                            {plan.recommended && (
                              <span className="text-[11px] font-medium text-[#1D4ED8]">
                                · Popular
                              </span>
                            )}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#6B6E76]">
                            {plan.billingNote}
                          </p>
                        </div>
                        {isSelected && (
                          <Check
                            className="h-4 w-4 shrink-0 text-[#1D4ED8]"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <div className="mt-3 flex items-baseline gap-2 tabular-nums">
                        {isPaid ? (
                          <>
                            <span className="font-mono text-lg font-semibold text-[#1D4ED8]">
                              {formatDollar(plan.halfMonthlyUsd!)}
                              <span className="text-xs font-normal text-[#5F6168]">
                                /mo
                              </span>
                            </span>
                            {typeof plan.officialMonthlyUsd === 'number' && (
                              <span className="font-mono text-xs text-[#787B82] line-through">
                                {formatDollar(plan.officialMonthlyUsd)}
                              </span>
                            )}
                          </>
                        ) : isFree ? (
                          <span className="font-mono text-lg font-semibold text-[#0E0E10]">
                            Free
                          </span>
                        ) : (
                          <span className="font-mono text-sm font-medium text-[#0E0E10]">
                            Usage-based
                          </span>
                        )}
                      </div>

                      <ul className="mt-3 space-y-1.5 text-xs text-[#4B4D54]">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#9CA0A6]"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-auto pt-3.5">
                        {isPaid ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPlanId(plan.id);
                              onAddToCart(app.id, plan.id);
                            }}
                            className={`inline-flex h-8 w-full items-center justify-center rounded-md px-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              planInCart
                                ? 'bg-[#EEF2FF] text-[#1D4ED8] hover:bg-[#DBEAFE]'
                                : isSelected
                                  ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                                  : 'bg-[#0E0E10] text-white hover:bg-[#1D4ED8]'
                            }`}
                          >
                            {planInCart
                              ? `In cart · Add another`
                              : `Add ${plan.name} to cart`}
                          </button>
                        ) : (
                          <a
                            href={app.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex h-8 w-full items-center justify-center gap-1 rounded-md border border-[#D8D8D4] bg-white px-3 text-xs font-medium text-[#0E0E10] transition-colors hover:border-[#0E0E10] whitespace-nowrap"
                          >
                            {isFree ? 'Try free on site' : 'View pricing'}
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Structured Metadata Definition List */}
          <dl className="mt-7 divide-y divide-[#ECECE8] border-y border-[#ECECE8] text-sm">
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-[#5F6168]">Half price (50%)</dt>
              <dd className="col-span-2 text-sm tabular-nums">
                <span className="font-mono font-semibold text-[#1D4ED8]">
                  {app.startingPriceLabel}
                </span>
                {typeof app.officialPriceUsd === 'number' &&
                  app.officialPriceUsd > 0 && (
                    <span className="ml-2 font-mono text-xs text-[#787B82] line-through">
                      {formatDollar(app.officialPriceUsd)}/mo official
                    </span>
                  )}
              </dd>
            </div>
            {app.officialPlanName && (
              <div className="grid grid-cols-3 gap-4 py-3">
                <dt className="text-[#5F6168]">Stated plan</dt>
                <dd className="col-span-2 text-xs leading-relaxed text-[#3D3F45]">
                  <span className="font-medium text-[#0E0E10]">
                    {app.officialPlanName}
                  </span>
                  {app.officialPriceNote ? ` · ${app.officialPriceNote}` : ''}
                </dd>
              </div>
            )}
            {app.originalPkr !== undefined &&
              typeof app.catalogRateUsd === 'number' && (
                <div className="grid grid-cols-3 gap-4 py-3">
                  <dt className="text-[#5F6168]">PKR list rate</dt>
                  <dd className="col-span-2 text-xs leading-relaxed text-[#3D3F45] tabular-nums">
                    <span className="font-mono font-medium text-[#0E0E10]">
                      {formatDollar(app.catalogRateUsd)} (2× USD)
                    </span>
                    {app.billingPeriod ? ` · ${app.billingPeriod}` : ''}
                    <span className="mt-0.5 block text-[#5F6168]">
                      Source PKR {app.originalPkr.toLocaleString()} ÷{' '}
                      {PKR_PER_USD} = $
                      {(app.originalPkr / PKR_PER_USD).toFixed(2)} × 2
                    </span>
                  </dd>
                </div>
              )}
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-[#5F6168]">Free tier notes</dt>
              <dd className="col-span-2 text-[#3D3F45]">
                {app.freeTierSummary}
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-[#5F6168]">Platforms</dt>
              <dd className="col-span-2 text-[#3D3F45]">
                {app.platforms.join(' · ')}
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-[#5F6168]">Developer access</dt>
              <dd className="col-span-2 text-[#3D3F45]">
                {app.hasApi ? 'Public API available' : 'Web / app interface only'}
                {app.isOpenSource ? ' · Open source' : ''}
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-3">
              <dt className="text-[#5F6168]">Founded</dt>
              <dd className="col-span-2 font-mono text-[#0E0E10] tabular-nums">
                {app.founded}
              </dd>
            </div>
          </dl>

          {/* Key Features */}
          <div className="mt-7">
            <h3 className="text-sm font-semibold text-[#0E0E10]">
              Key capabilities
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#3D3F45]">
              {app.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#1D4ED8]"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Best for */}
          <div className="mt-7">
            <h3 className="text-sm font-semibold text-[#0E0E10]">Best for</h3>
            <p className="mt-2 text-sm text-[#4B4D54]">
              {app.bestFor.join(' · ')}
            </p>
          </div>

          {/* Similar apps */}
          {similarApps.length > 0 && (
            <div className="mt-8 border-t border-[#ECECE8] pt-6">
              <h3 className="text-sm font-semibold text-[#0E0E10]">
                More in {app.category}
              </h3>
              <div className="mt-3 divide-y divide-[#F0F0EC] rounded-lg border border-[#E5E5E2]">
                {similarApps.map((sim) => (
                  <button
                    key={sim.id}
                    type="button"
                    onClick={() => onSelectApp(sim.id)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FAF9F7] cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <AppMonogram
                        initials={sim.initials}
                        tone={sim.accentTone}
                        size="sm"
                        website={sim.website}
                        name={sim.name}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#0E0E10]">
                          {sim.name}
                        </p>
                        <p className="truncate text-xs text-[#5F6168]">
                          {sim.maker}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[#5F6168] tabular-nums whitespace-nowrap">
                      {sim.startingPriceLabel}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
