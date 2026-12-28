import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SPOTLIGHT_CATEGORIES } from '../data/apps';
import { CATEGORY_HUBS } from '../data/categoryHubs';
import type { AiApp, AppCategory } from '../types';

interface CategorySpotlightsProps {
  apps: AiApp[];
  onSelectCategory: (category: AppCategory) => void;
}

export function CategorySpotlights({
  apps,
  onSelectCategory,
}: CategorySpotlightsProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      aria-labelledby="spotlight-heading"
      className="border-b border-[#E5E5E2] bg-[#F6F6F4]"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-14">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="spotlight-heading"
              className="font-display text-2xl font-semibold tracking-tight text-[#0E0E10]"
            >
              Featured Creative Modalities
            </h2>
            <p className="mt-1 text-sm text-[#5F6168]">
              Open dedicated landing pages for audio, video, writing, avatars, design, code, and more.
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SPOTLIGHT_CATEGORIES.map((item) => {
            const count = apps.filter((a) => a.category === item.category).length;
            const hasFailed = failedImages[item.category];

            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onSelectCategory(item.category)}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E2DE] bg-white text-left transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECECE9]">
                  {!hasFailed ? (
                    <img
                      src={item.imageSrc}
                      alt={item.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [item.category]: true,
                        }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F2F2EF] to-[#E3E5EA] p-6">
                      <span className="font-display text-lg font-medium text-[#0E0E10]">
                        {item.title}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-[#0E0E10] transition-colors group-hover:text-[#1D4ED8]">
                      {item.title}
                    </h3>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#8A8D94] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1D4ED8]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1.5 text-sm leading-snug text-[#5F6168]">
                    {item.subtitle}
                  </p>
                  <p className="mt-auto pt-4 text-xs text-[#5F6168] tabular-nums">
                    <span className="font-mono text-[#0E0E10]">{count} apps</span>
                    <span aria-hidden="true" className="mx-2 text-[#C8C8C4]">
                      ·
                    </span>
                    <span>{item.featuredNames}</span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* All 10 dedicated landing page quick links */}
        <div className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-[#E5E5E2] pt-6">
          <span className="mr-1 text-xs font-medium text-[#5F6168]">
            All landing pages:
          </span>
          {CATEGORY_HUBS.map((hub) => (
            <button
              key={hub.slug}
              type="button"
              onClick={() => onSelectCategory(hub.category)}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D8D8D4] bg-white px-3 text-xs font-medium text-[#0E0E10] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] cursor-pointer whitespace-nowrap"
            >
              {hub.shortLabel}
              <ArrowUpRight className="h-3 w-3 text-[#8A8D94]" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
