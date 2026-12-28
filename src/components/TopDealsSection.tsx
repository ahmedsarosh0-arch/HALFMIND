import { ArrowRight } from 'lucide-react';
import type { AiApp } from '../types';
import { AppMonogram } from './AppMonogram';

function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

interface TopDealsSectionProps {
  apps: AiApp[];
  onSelectApp: (appId: string) => void;
  onViewAllPricing: () => void;
}

const FEATURED_DEAL_IDS = [
  'chatgpt',
  'canva-magic',
  'elevenlabs',
  'midjourney',
  'runway',
  'claude',
  'perplexity',
  'heygen',
  'notion-ai',
];

function shortSubtitle(tagline: string): string {
  const first = tagline.split(/[.—;]/)[0]?.trim() || tagline;
  return first.length > 34 ? `${first.slice(0, 31).trim()}…` : first;
}

export function TopDealsSection({
  apps,
  onSelectApp,
  onViewAllPricing,
}: TopDealsSectionProps) {
  const deals = FEATURED_DEAL_IDS.map((id) =>
    apps.find((app) => app.id === id)
  ).filter((app): app is AiApp => Boolean(app));

  // Fall back to other priced featured apps if any ID is absent
  const finalDeals =
    deals.length >= 9
      ? deals.slice(0, 9)
      : [
          ...deals,
          ...apps.filter(
            (app) =>
              !deals.some((d) => d.id === app.id) &&
              typeof app.halfPriceUsd === 'number' &&
              app.halfPriceUsd > 0
          ),
        ].slice(0, 9);

  if (finalDeals.length === 0) return null;

  return (
    <section
      id="top-deals"
      className="border-b border-[#E5E5E2] bg-gradient-to-b from-[#F5F3FF]/65 via-white to-white"
    >
      <div className="mx-auto max-w-[1400px] px-5 py-12 sm:px-8 sm:py-14">
        <div className="text-center">
          <div className="mx-auto flex max-w-md items-center justify-center gap-4">
            <span
              aria-hidden="true"
              className="h-[2px] flex-1 bg-gradient-to-r from-transparent to-[#6D28D9]"
            />
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0E0E10] sm:text-3xl whitespace-nowrap">
              Top 9 Deals
            </h2>
            <span
              aria-hidden="true"
              className="h-[2px] flex-1 bg-gradient-to-l from-transparent to-[#6D28D9]"
            />
          </div>
          <p className="mt-1.5 text-sm text-[#4B4D54]">
            Popular AI subscriptions listed at half their official monthly US rate.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
          {finalDeals.map((app) => {
            const hasHalfPrice =
              typeof app.halfPriceUsd === 'number' && app.halfPriceUsd > 0;
            const hasOfficialPrice =
              typeof app.officialPriceUsd === 'number' &&
              app.officialPriceUsd > 0;
            const discountPct =
              hasHalfPrice && hasOfficialPrice
                ? Math.round(
                    ((app.officialPriceUsd! - app.halfPriceUsd!) /
                      app.officialPriceUsd!) *
                      100
                  )
                : 50;

            return (
              <div
                key={app.id}
                onClick={() => onSelectApp(app.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectApp(app.id);
                  }
                }}
                className="deal-card-lift group flex flex-col rounded-2xl border border-[#E6E3F4] bg-white p-3.5 text-left shadow-[0_6px_18px_-12px_rgba(67,56,202,0.22)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
              >
                <div className="flex items-start justify-between gap-1.5">
                  <AppMonogram
                    initials={app.initials}
                    tone={app.accentTone}
                    size="md"
                    website={app.website}
                    name={app.name}
                  />
                  <span className="text-right font-mono text-[11px] font-semibold leading-tight text-[#6D28D9] tabular-nums">
                    Save {discountPct}%
                  </span>
                </div>

                <h3 className="mt-3 truncate font-display text-sm font-bold text-[#0E0E10] group-hover:text-[#5B21B6]">
                  {app.name}
                </h3>
                <p className="mt-0.5 line-clamp-2 min-h-[30px] text-[11px] leading-snug text-[#5F6168]">
                  {shortSubtitle(app.tagline)}
                </p>

                <div className="mt-auto pt-3">
                  <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums">
                    <span className="font-mono text-sm font-bold text-[#5B21B6]">
                      {hasHalfPrice
                        ? formatUsd(app.halfPriceUsd!)
                        : app.startingPriceLabel}
                    </span>
                    {hasOfficialPrice && (
                      <span className="font-mono text-[11px] text-[#8B8E96] line-through">
                        {formatUsd(app.officialPriceUsd!)}
                      </span>
                    )}
                  </div>

                  <span className="mt-2.5 flex w-full items-center justify-center gap-1 rounded-full border border-[#C4B5FD] bg-white py-1.5 text-[11px] font-semibold text-[#5B21B6] transition-colors duration-150 group-hover:border-[#6D28D9] group-hover:bg-[#6D28D9] group-hover:text-white whitespace-nowrap">
                    Get Deal
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-7 text-center">
          <button
            type="button"
            onClick={onViewAllPricing}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B21B6] underline decoration-[#C4B5FD] underline-offset-4 transition-colors hover:text-[#4C1D95] hover:decoration-[#4C1D95] cursor-pointer"
          >
            Compare all {apps.length} apps &amp; plans at 50% off
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
