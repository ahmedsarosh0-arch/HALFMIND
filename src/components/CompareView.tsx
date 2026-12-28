import { useState } from 'react';
import { ExternalLink, Plus, X } from 'lucide-react';
import { COMPARE_PRESETS } from '../data/apps';
import { formatDollar } from '../data/officialPricing';
import type { AiApp } from '../types';
import { AppMonogram } from './AppMonogram';

interface CompareViewProps {
  allApps: AiApp[];
  selectedIds: string[];
  onAddApp: (id: string) => void;
  onRemoveApp: (id: string) => void;
  onLoadPreset: (ids: string[]) => void;
  onClearAll: () => void;
  onSelectApp: (id: string) => void;
}

export function CompareView({
  allApps,
  selectedIds,
  onAddApp,
  onRemoveApp,
  onLoadPreset,
  onClearAll,
  onSelectApp,
}: CompareViewProps) {
  const [addSelection, setAddSelection] = useState('');
  const selectedApps = selectedIds
    .map((id) => allApps.find((a) => a.id === id))
    .filter((a): a is AiApp => Boolean(a));

  const availableApps = allApps
    .filter((a) => !selectedIds.includes(a.id))
    .sort((a, b) => a.name.localeCompare(b.name));

  const handleAddChange = (id: string) => {
    setAddSelection('');
    if (id && selectedIds.length < 4) {
      onAddApp(id);
    }
  };

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#5F6168]">
            Side-by-Side Comparison
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0E0E10] sm:text-4xl">
            Compare up to four AI apps directly.
          </h1>
          <p className="mt-2 text-sm text-[#4B4D54]">
            Evaluate pricing tiers, API availability, free allowance, platforms,
            and standout capabilities across competing tools.
          </p>
        </div>

        {selectedApps.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="self-start text-sm font-medium text-[#5F6168] underline underline-offset-4 hover:text-[#0E0E10] sm:self-auto cursor-pointer whitespace-nowrap"
          >
            Clear comparison
          </button>
        )}
      </div>

      {/* Presets & Add Selector */}
      <div className="mt-8 flex flex-col gap-4 border-y border-[#E5E5E2] py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-[#5F6168]">
            Quick presets:
          </span>
          {COMPARE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onLoadPreset(preset.appIds)}
              className="inline-flex h-8 items-center rounded-md border border-[#D8D8D4] bg-white px-3 text-xs font-medium text-[#0E0E10] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] cursor-pointer whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {selectedApps.length < 4 && (
          <div className="flex items-center gap-2 shrink-0">
            <Plus className="h-4 w-4 text-[#5F6168]" aria-hidden="true" />
            <select
              value={addSelection}
              onChange={(e) => handleAddChange(e.target.value)}
              aria-label="Add an app to compare"
              className="h-9 rounded-md border border-[#D8D8D4] bg-white px-3 text-xs font-medium text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 cursor-pointer"
            >
              <option value="">Add app to comparison...</option>
              {availableApps.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.name} ({app.category})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {selectedApps.length === 0 ? (
        <div className="mt-10 rounded-xl border border-[#E5E5E2] bg-[#FAF9F7] px-6 py-16 text-center">
          <p className="font-display text-xl font-semibold text-[#0E0E10]">
            Select apps to start comparing
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5F6168]">
            Choose a preset above (such as Higgsfield vs Runway vs Kling vs
            Sora) or add apps from the directory.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {COMPARE_PRESETS.slice(0, 2).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onLoadPreset(preset.appIds)}
                className="rounded-md bg-[#0E0E10] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                Load {preset.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-[#E5E5E2]">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E5E5E2] bg-[#FAF9F7]">
                <th className="w-44 p-4 align-top text-xs font-medium text-[#5F6168]">
                  Attribute
                </th>
                {selectedApps.map((app) => (
                  <th
                    key={app.id}
                    className="min-w-[200px] border-l border-[#EFEFEC] p-4 align-top font-normal"
                  >
                    <div className="flex items-start justify-between gap-2">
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
                        <div>
                          <p className="font-display text-base font-semibold text-[#0E0E10] group-hover:text-[#1D4ED8]">
                            {app.name}
                          </p>
                          <p className="text-xs text-[#6B6E76]">{app.maker}</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveApp(app.id)}
                        aria-label={`Remove ${app.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-[#787B82] hover:bg-[#E5E5E2] hover:text-[#0E0E10] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFEC] bg-white text-sm">
              <tr>
                <td className="p-4 text-xs font-medium text-[#5F6168]">Category</td>
                {selectedApps.map((app) => (
                  <td
                    key={app.id}
                    className="border-l border-[#EFEFEC] p-4 text-sm text-[#0E0E10]"
                  >
                    {app.category}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-[#5F6168]">
                  Pricing model
                </td>
                {selectedApps.map((app) => (
                  <td
                    key={app.id}
                    className="border-l border-[#EFEFEC] p-4 text-sm text-[#0E0E10]"
                  >
                    {app.pricingModel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-[#5F6168]">
                  Official price
                </td>
                {selectedApps.map((app) => (
                  <td
                    key={app.id}
                    className="border-l border-[#EFEFEC] p-4 font-mono text-xs text-[#6B6E76] tabular-nums"
                  >
                    {typeof app.officialPriceUsd === 'number' &&
                    app.officialPriceUsd > 0 ? (
                      <>
                        <span className="line-through">
                          {formatDollar(app.officialPriceUsd)}/mo
                        </span>
                        {app.officialPlanName && (
                          <span className="mt-0.5 block font-sans text-[11px] text-[#787B82]">
                            {app.officialPlanName}
                          </span>
                        )}
                      </>
                    ) : app.officialPriceUsd === 0 ? (
                      'Free'
                    ) : (
                      'Usage-based'
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-[#5F6168]">
                  Half price (50%)
                </td>
                {selectedApps.map((app) => (
                  <td
                    key={app.id}
                    className="border-l border-[#EFEFEC] p-4 font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums"
                  >
                    {app.startingPriceLabel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 align-top text-xs font-medium text-[#5F6168]">
                  All plans (50% off)
                </td>
                {selectedApps.map((app) => (
                  <td
                    key={app.id}
                    className="border-l border-[#EFEFEC] p-4 align-top text-xs"
                  >
                    {app.plans && app.plans.length > 0 ? (
                      <ul className="space-y-1.5">
                        {app.plans.map((plan) => (
                          <li
                            key={plan.id}
                            className="flex items-baseline justify-between gap-2"
                          >
                            <span className="truncate text-[#3D3F45]">
                              {plan.name}
                            </span>
                            <span className="shrink-0 font-mono text-[#0E0E10] tabular-nums">
                              {typeof plan.halfMonthlyUsd === 'number' &&
                              plan.halfMonthlyUsd > 0
                                ? `${formatDollar(plan.halfMonthlyUsd)}`
                                : plan.officialMonthlyUsd === 0
                                  ? 'Free'
                                  : 'Usage'}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-[#787B82]">—</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-[#5F6168]">
                  Free tier
                </td>
                {selectedApps.map((app) => (
                  <td
                    key={app.id}
                    className="border-l border-[#EFEFEC] p-4 text-xs leading-relaxed text-[#3D3F45]"
                  >
                    <span className="font-medium text-[#0E0E10]">
                      {app.hasFreeTier ? 'Yes' : 'No'}
                    </span>
                    <span className="block mt-0.5">{app.freeTierSummary}</span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-[#5F6168]">
                  Public API
                </td>
                {selectedApps.map((app) => (
                  <td
                    key={app.id}
                    className="border-l border-[#EFEFEC] p-4 text-sm text-[#0E0E10]"
                  >
                    {app.hasApi ? 'Available' : 'Not offered'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-[#5F6168]">
                  Open source
                </td>
                {selectedApps.map((app) => (
                  <td
                    key={app.id}
                    className="border-l border-[#EFEFEC] p-4 text-sm text-[#0E0E10]"
                  >
                    {app.isOpenSource ? 'Yes' : 'No'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-[#5F6168]">
                  Platforms
                </td>
                {selectedApps.map((app) => (
                  <td
                    key={app.id}
                    className="border-l border-[#EFEFEC] p-4 text-xs text-[#3D3F45]"
                  >
                    {app.platforms.join(' · ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-[#5F6168]">
                  Best for
                </td>
                {selectedApps.map((app) => (
                  <td
                    key={app.id}
                    className="border-l border-[#EFEFEC] p-4 text-xs leading-relaxed text-[#3D3F45]"
                  >
                    {app.bestFor.join(' · ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 align-top text-xs font-medium text-[#5F6168]">
                  Key features
                </td>
                {selectedApps.map((app) => (
                  <td
                    key={app.id}
                    className="border-l border-[#EFEFEC] p-4 align-top"
                  >
                    <ul className="space-y-1.5 text-xs text-[#3D3F45]">
                      {app.features.map((feat) => (
                        <li key={feat}>{feat}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-[#5F6168]">Founded</td>
                {selectedApps.map((app) => (
                  <td
                    key={app.id}
                    className="border-l border-[#EFEFEC] p-4 font-mono text-xs text-[#0E0E10] tabular-nums"
                  >
                    {app.founded}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-[#5F6168]">Link</td>
                {selectedApps.map((app) => (
                  <td key={app.id} className="border-l border-[#EFEFEC] p-4">
                    <a
                      href={app.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:underline"
                    >
                      Visit site
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
