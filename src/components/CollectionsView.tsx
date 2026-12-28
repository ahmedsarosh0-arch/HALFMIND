import { Bookmark, GitCompareArrows } from 'lucide-react';
import { CURATED_COLLECTIONS } from '../data/apps';
import type { AiApp } from '../types';
import { AppMonogram } from './AppMonogram';

interface CollectionsViewProps {
  apps: AiApp[];
  savedIds: string[];
  onSelectApp: (id: string) => void;
  onCompareStack: (appIds: string[]) => void;
  onSaveStack: (appIds: string[]) => void;
}

export function CollectionsView({
  apps,
  savedIds,
  onSelectApp,
  onCompareStack,
  onSaveStack,
}: CollectionsViewProps) {
  const appMap = new Map(apps.map((app) => [app.id, app]));

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
      <div className="max-w-2xl">
        <p className="text-xs font-medium tracking-wide text-[#5F6168]">
          Curated Toolkits
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0E0E10] sm:text-4xl">
          Stacks organized by real creative workflows.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4B4D54]">
          Instead of choosing tools in isolation, explore paired apps that work
          naturally together—from film directing and voice dubbing to solo
          software shipping.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {CURATED_COLLECTIONS.map((collection, index) => {
          const stackApps = collection.appIds
            .map((id) => appMap.get(id))
            .filter((item): item is AiApp => Boolean(item));
          const allSaved = stackApps.every((a) => savedIds.includes(a.id));

          return (
            <article
              key={collection.id}
              className="flex flex-col rounded-xl border border-[#E5E5E2] bg-white p-6 sm:p-8"
            >
              <p className="font-mono text-xs text-[#6B6E76] tabular-nums">
                {String(index + 1).padStart(2, '0')}
                <span aria-hidden="true" className="mx-2 text-[#C8C8C4]">
                  ·
                </span>
                <span className="font-sans">{collection.audience}</span>
              </p>
              <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-[#0E0E10]">
                {collection.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4B4D54]">
                {collection.description}
              </p>

              <div className="mt-6 divide-y divide-[#F0F0EC] border-y border-[#E5E5E2]">
                {stackApps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => onSelectApp(app.id)}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-[#FAF9F7] cursor-pointer px-2 -mx-2 rounded-md"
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
                        <p className="truncate text-sm font-medium text-[#0E0E10]">
                          {app.name}
                        </p>
                        <p className="truncate text-xs text-[#5F6168]">
                          {app.category} · {app.startingPriceLabel}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#1D4ED8] whitespace-nowrap">
                      View
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onCompareStack(collection.appIds)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0E0E10] px-4 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer whitespace-nowrap"
                >
                  <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                  Compare stack
                </button>
                <button
                  type="button"
                  onClick={() => onSaveStack(collection.appIds)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D8D8D4] bg-white px-4 text-xs font-medium text-[#0E0E10] transition-colors hover:border-[#0E0E10] cursor-pointer whitespace-nowrap"
                >
                  <Bookmark
                    className="h-3.5 w-3.5"
                    fill={allSaved ? 'currentColor' : 'none'}
                  />
                  {allSaved ? 'All saved' : 'Save all 4'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
