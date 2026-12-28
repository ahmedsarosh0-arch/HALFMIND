import { useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  ExternalLink,
  GitCompareArrows,
} from 'lucide-react';
import type { AiApp } from '../types';
import { safeCsvCell } from '../utils/payment';
import { AppMonogram } from './AppMonogram';

interface SavedViewProps {
  savedApps: AiApp[];
  onRemoveSaved: (id: string) => void;
  onCompareStack: (ids: string[]) => void;
  onSelectApp: (id: string) => void;
  onBrowseDirectory: () => void;
}

export function SavedView({
  savedApps,
  onRemoveSaved,
  onCompareStack,
  onSelectApp,
  onBrowseDirectory,
}: SavedViewProps) {
  const [copied, setCopied] = useState(false);

  const handleExportCsv = () => {
    const header = ['Name', 'Maker', 'Category', 'Pricing', 'Starting', 'API', 'Website'];
    const rows = savedApps.map((app) => [
      app.name,
      app.maker,
      app.category,
      app.pricingModel,
      app.startingPriceLabel,
      app.hasApi ? 'Yes' : 'No',
      app.website,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map(safeCsvCell).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'halfmind-saved-ai-apps.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyLinks = async () => {
    const text = savedApps
      .map((app) => `${app.name} (${app.category}) — ${app.website}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#5F6168]">
            Personal Toolkit
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0E0E10] sm:text-4xl">
            Saved AI apps ({savedApps.length})
          </h1>
          <p className="mt-2 text-sm text-[#4B4D54]">
            Bookmarks stay stored locally in your browser so you can shortlist
            tools, export a CSV, or copy links for your team.
          </p>
        </div>

        {savedApps.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            {savedApps.length >= 2 && (
              <button
                type="button"
                onClick={() => onCompareStack(savedApps.slice(0, 4).map((a) => a.id))}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0E0E10] px-3.5 text-xs font-medium text-white hover:bg-[#1D4ED8] cursor-pointer whitespace-nowrap"
              >
                <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                Compare {Math.min(savedApps.length, 4)}
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyLinks}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D8D8D4] bg-white px-3.5 text-xs font-medium text-[#0E0E10] hover:border-[#0E0E10] cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copied ? 'Copied' : 'Copy links'}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D8D8D4] bg-white px-3.5 text-xs font-medium text-[#0E0E10] hover:border-[#0E0E10] cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export CSV
            </button>
          </div>
        )}
      </div>

      {savedApps.length === 0 ? (
        <div className="mt-10 rounded-xl border border-[#E5E5E2] bg-[#FAF9F7] px-6 py-16 text-center">
          <p className="font-display text-xl font-semibold text-[#0E0E10]">
            No apps saved yet
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5F6168]">
            Click the bookmark icon on any app in the directory—like ElevenLabs,
            HeyGen, or Higgsfield—to keep it handy in your personal shortlist.
          </p>
          <button
            type="button"
            onClick={onBrowseDirectory}
            className="mt-6 rounded-md bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
          >
            Browse directory
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {savedApps.map((app) => (
            <article
              key={app.id}
              className="flex flex-col rounded-xl border border-[#E5E5E2] bg-white p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelectApp(app.id)}
                  className="flex min-w-0 items-center gap-3 text-left cursor-pointer group"
                >
                  <AppMonogram
                    initials={app.initials}
                    tone={app.accentTone}
                    website={app.website}
                    name={app.name}
                  />
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-lg font-semibold text-[#0E0E10] group-hover:text-[#1D4ED8]">
                      {app.name}
                    </h2>
                    <p className="truncate text-xs text-[#6B6E76]">
                      {app.category}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveSaved(app.id)}
                  aria-label={`Remove ${app.name} from saved`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#EEF2FF] text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
                >
                  <Bookmark className="h-4 w-4" fill="currentColor" />
                </button>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-[#3D3F45]">
                {app.tagline}
              </p>
              <div className="mt-auto pt-5">
                <div className="flex items-center justify-between border-t border-[#F0F0EC] pt-4">
                  <span className="font-mono text-xs text-[#0E0E10] tabular-nums">
                    {app.startingPriceLabel}
                  </span>
                  <a
                    href={app.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline"
                  >
                    Visit site
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
