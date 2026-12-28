import { useMemo, useState } from 'react';
import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { formatDollar } from '../data/officialPricing';
import type { AiApp, AppPlan } from '../types';
import { AppMonogram } from './AppMonogram';

interface InteractiveStackPlannerProps {
  apps: AiApp[];
  onAddStackToCart: (entries: { appId: string; planId?: string }[]) => void;
  onSelectApp: (appId: string) => void;
}

interface StackPreset {
  id: string;
  label: string;
  description: string;
  appIds: string[];
}

const STACK_PRESETS: StackPreset[] = [
  {
    id: 'video-studio',
    label: 'Video Studio',
    description: 'Voice, avatars, cinema motion, and score for client spots.',
    appIds: ['elevenlabs', 'heygen', 'higgsfield', 'runway', 'suno'],
  },
  {
    id: 'creator',
    label: 'Solo Creator',
    description: 'Scripts, visuals, voiceovers, and short-form editing.',
    appIds: ['chatgpt', 'midjourney', 'elevenlabs', 'descript', 'canva-magic'],
  },
  {
    id: 'seo-agency',
    label: 'SEO & Content',
    description: 'Keyword tracking, briefs, writing, and plagiarism checks.',
    appIds: ['semrush', 'ahrefs', 'surfer-seo', 'grammarly', 'chatgpt'],
  },
  {
    id: 'developer',
    label: 'Developer',
    description: 'AI coding editors, reasoning, UI generation, and research.',
    appIds: ['cursor', 'claude', 'v0', 'perplexity', 'github-copilot'],
  },
  {
    id: 'researcher',
    label: 'Research & Study',
    description: 'Deep answers, document synthesis, grammar, and translation.',
    appIds: ['claude', 'chatgpt', 'perplexity', 'deepl', 'grammarly'],
  },
];

function getPaidPlans(app: AiApp): AppPlan[] {
  return (app.plans ?? []).filter(
    (p) => typeof p.halfMonthlyUsd === 'number' && p.halfMonthlyUsd > 0
  );
}

function getDefaultPaidPlan(app: AiApp): AppPlan | null {
  const paid = getPaidPlans(app);
  if (paid.length === 0) return null;
  return paid.find((p) => p.recommended) ?? paid[0];
}

export function InteractiveStackPlanner({
  apps,
  onAddStackToCart,
  onSelectApp,
}: InteractiveStackPlannerProps) {
  const [activePresetId, setActivePresetId] = useState<string>(STACK_PRESETS[0].id);
  const [enabledIds, setEnabledIds] = useState<string[]>(STACK_PRESETS[0].appIds);
  const [selectedPlanByApp, setSelectedPlanByApp] = useState<Record<string, string>>({});

  const appMap = useMemo(() => new Map(apps.map((a) => [a.id, a])), [apps]);

  const activePreset =
    STACK_PRESETS.find((p) => p.id === activePresetId) ?? STACK_PRESETS[0];

  const handleSelectPreset = (preset: StackPreset) => {
    setActivePresetId(preset.id);
    setEnabledIds(preset.appIds);
  };

  const toggleApp = (appId: string) => {
    setEnabledIds((prev) =>
      prev.includes(appId) ? prev.filter((id) => id !== appId) : [...prev, appId]
    );
  };

  const displayedApps = useMemo(
    () =>
      activePreset.appIds
        .map((id) => appMap.get(id))
        .filter((a): a is AiApp => Boolean(a)),
    [activePreset.appIds, appMap]
  );

  const selectedEntries = useMemo(() => {
    return displayedApps
      .filter((app) => enabledIds.includes(app.id))
      .map((app) => {
        const paidPlans = getPaidPlans(app);
        const chosenId = selectedPlanByApp[app.id];
        const plan =
          paidPlans.find((p) => p.id === chosenId) ?? getDefaultPaidPlan(app);
        if (!plan || typeof plan.halfMonthlyUsd !== 'number') return null;
        return {
          app,
          plan,
          official: plan.officialMonthlyUsd ?? plan.halfMonthlyUsd * 2,
          half: plan.halfMonthlyUsd,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [displayedApps, enabledIds, selectedPlanByApp]);

  const officialTotal = useMemo(
    () =>
      Math.round(
        selectedEntries.reduce((sum, item) => sum + item.official, 0) * 100
      ) / 100,
    [selectedEntries]
  );

  const halfTotal = useMemo(
    () =>
      Math.round(
        selectedEntries.reduce((sum, item) => sum + item.half, 0) * 100
      ) / 100,
    [selectedEntries]
  );

  const monthlySavings = Math.max(
    0,
    Math.round((officialTotal - halfTotal) * 100) / 100
  );
  const yearlySavings = Math.round(monthlySavings * 12 * 100) / 100;
  const barWidth =
    officialTotal > 0 ? Math.max(4, Math.round((halfTotal / officialTotal) * 100)) : 0;

  return (
    <section
      id="calculator"
      aria-labelledby="planner-heading"
      className="border-b border-[#E5E5E2] bg-[#FAF9F7]"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#5F6168]">
              Interactive Stack &amp; Savings Estimator
            </p>
            <h2
              id="planner-heading"
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0E0E10]"
            >
              Build your AI stack and see instant 50% savings.
            </h2>
            <p className="mt-2 text-sm text-[#4B4D54]">
              Pick a workflow preset, toggle individual tools, and switch tiers
              to compare official monthly retail cost against HalfMind rates.
            </p>
          </div>

          {/* Preset switcher */}
          <div
            role="tablist"
            aria-label="Stack presets"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {STACK_PRESETS.map((preset) => {
              const active = preset.id === activePresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectPreset(preset)}
                  className={`h-9 rounded-md px-3.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0E0E10] text-white'
                      : 'border border-[#D8D8D4] bg-white text-[#4B4D54] hover:border-[#0E0E10] hover:text-[#0E0E10]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive app & tier rows */}
          <div className="divide-y divide-[#E8E8E4] overflow-hidden rounded-xl border border-[#E5E5E2] bg-white lg:col-span-8">
            <div className="flex items-center justify-between bg-[#FDFDFC] px-5 py-3 text-xs text-[#5F6168]">
              <span>{activePreset.description}</span>
              <span className="font-mono tabular-nums whitespace-nowrap ml-3">
                {selectedEntries.length}/{displayedApps.length} selected
              </span>
            </div>

            {displayedApps.map((app) => {
              const checked = enabledIds.includes(app.id);
              const paidPlans = getPaidPlans(app);
              const activePlan =
                paidPlans.find((p) => p.id === selectedPlanByApp[app.id]) ??
                getDefaultPaidPlan(app);

              return (
                <div
                  key={app.id}
                  className={`flex flex-col gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                    checked ? 'bg-white' : 'bg-[#FAF9F7] opacity-65'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      aria-label={`Include ${app.name} in stack`}
                      onClick={() => toggleApp(app.id)}
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                          : 'border-[#C8C8C4] bg-white hover:border-[#0E0E10]'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectApp(app.id)}
                      className="flex min-w-0 items-center gap-3 text-left cursor-pointer group"
                    >
                      <AppMonogram
                        initials={app.initials}
                        tone={app.accentTone}
                        size="sm"
                        website={app.website}
                        name={app.name}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0E0E10] group-hover:text-[#1D4ED8]">
                          {app.name}
                        </p>
                        <p className="truncate text-xs text-[#6B6E76]">
                          {app.category}
                        </p>
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    {paidPlans.length > 0 && activePlan && (
                      <select
                        value={activePlan.id}
                        disabled={!checked}
                        aria-label={`Choose plan for ${app.name}`}
                        onChange={(e) =>
                          setSelectedPlanByApp((prev) => ({
                            ...prev,
                            [app.id]: e.target.value,
                          }))
                        }
                        className="h-8 max-w-[180px] rounded-md border border-[#D8D8D4] bg-white px-2.5 text-xs font-medium text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none disabled:cursor-not-allowed cursor-pointer"
                      >
                        {paidPlans.map((plan) => (
                          <option key={plan.id} value={plan.id}>
                            {plan.name} ({formatDollar(plan.halfMonthlyUsd!)}/mo)
                          </option>
                        ))}
                      </select>
                    )}

                    {activePlan && typeof activePlan.halfMonthlyUsd === 'number' && (
                      <div className="min-w-[82px] text-right tabular-nums">
                        <p className="font-mono text-sm font-semibold text-[#1D4ED8]">
                          {formatDollar(activePlan.halfMonthlyUsd)}
                        </p>
                        {typeof activePlan.officialMonthlyUsd === 'number' && (
                          <p className="font-mono text-[11px] text-[#787B82] line-through">
                            {formatDollar(activePlan.officialMonthlyUsd)}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Summary Panel */}
          <div className="flex flex-col justify-between rounded-xl border border-[#E5E5E2] bg-white p-6 lg:col-span-4">
            <div>
              <p className="text-xs font-medium text-[#5F6168]">
                Estimated monthly stack total
              </p>

              <div className="mt-4 flex items-baseline gap-3 tabular-nums">
                <span className="font-mono text-3xl font-semibold tracking-tight text-[#1D4ED8]">
                  {formatDollar(halfTotal)}
                </span>
                <span className="text-xs text-[#5F6168]">/mo</span>
              </div>

              {officialTotal > 0 && (
                <p className="mt-1 font-mono text-xs text-[#787B82] tabular-nums">
                  Official retail:{' '}
                  <span className="line-through">
                    {formatDollar(officialTotal)}/mo
                  </span>
                </p>
              )}

              {/* Visual savings bar */}
              <div className="mt-6 space-y-2.5">
                <div>
                  <div className="flex justify-between text-[11px] text-[#5F6168] tabular-nums">
                    <span>Official retail</span>
                    <span className="font-mono">{formatDollar(officialTotal)}</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#EFEFEC]">
                    <div
                      className="h-full rounded-full bg-[#9CA0A6] transition-all duration-300"
                      style={{ width: officialTotal > 0 ? '100%' : '0%' }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-medium text-[#0E0E10] tabular-nums">
                    <span>HalfMind 50% rate</span>
                    <span className="font-mono text-[#1D4ED8]">
                      {formatDollar(halfTotal)}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#EEF2FF]">
                    <div
                      className="h-full rounded-full bg-[#1D4ED8] transition-all duration-300"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-[#ECECE8] pt-5 tabular-nums">
                <div>
                  <dt className="text-[11px] text-[#5F6168]">Monthly savings</dt>
                  <dd className="mt-0.5 font-mono text-lg font-semibold text-[#15803D]">
                    {formatDollar(monthlySavings)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#5F6168]">Annual savings</dt>
                  <dd className="mt-0.5 font-mono text-lg font-semibold text-[#0E0E10]">
                    {formatDollar(yearlySavings)}
                  </dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              disabled={selectedEntries.length === 0}
              onClick={() =>
                onAddStackToCart(
                  selectedEntries.map((item) => ({
                    appId: item.app.id,
                    planId: item.plan.id,
                  }))
                )
              }
              className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#1D4ED8] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Add {selectedEntries.length}{' '}
              {selectedEntries.length === 1 ? 'plan' : 'plans'} to cart
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
