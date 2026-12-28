import { useEffect, useMemo, useState } from 'react';
import type { AiApp } from '../types';

interface AppMonogramProps {
  initials: string;
  tone: AiApp['accentTone'];
  size?: 'sm' | 'md' | 'lg';
  website?: string;
  name?: string;
}

const TONE_CLASSES: Record<AiApp['accentTone'], string> = {
  cobalt: 'bg-[#EEF2FF] text-[#1E3A8A] border-[#DBE4FE]',
  slate: 'bg-[#F1F3F5] text-[#1E293B] border-[#E2E6EA]',
  stone: 'bg-[#F4F3F0] text-[#292524] border-[#E5E3DC]',
  zinc: 'bg-[#F4F4F5] text-[#18181B] border-[#E4E4E7]',
  graphite: 'bg-[#18181B] text-[#FAFAFA] border-[#18181B]',
  steel: 'bg-[#EFF3F6] text-[#1E3A4C] border-[#DCE4EA]',
};

const SIZE_CLASSES: Record<NonNullable<AppMonogramProps['size']>, string> = {
  sm: 'h-8 w-8 text-[11px] rounded-md',
  md: 'h-10 w-10 text-xs rounded-lg',
  lg: 'h-12 w-12 text-sm rounded-lg',
};

const LOGO_PAD_CLASSES: Record<NonNullable<AppMonogramProps['size']>, string> = {
  sm: 'p-1',
  md: 'p-1.5',
  lg: 'p-2',
};

function extractSafeHostname(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    const host = parsed.hostname.replace(/^www\./i, '').trim();
    if (!host || !host.includes('.')) return null;
    return host;
  } catch {
    return null;
  }
}

export function AppMonogram({
  initials,
  tone,
  size = 'md',
  website,
  name,
}: AppMonogramProps) {
  const host = useMemo(() => extractSafeHostname(website), [website]);
  const logoCandidates = useMemo(() => {
    if (!host) return [];
    const encoded = encodeURIComponent(host);
    return [
      `https://www.google.com/s2/favicons?domain=${encoded}&sz=128`,
      `https://icons.duckduckgo.com/ip3/${encoded}.ico`,
    ];
  }, [host]);

  const [sourceIndex, setSourceIndex] = useState(0);
  const [failedAll, setFailedAll] = useState(false);

  useEffect(() => {
    setSourceIndex(0);
    setFailedAll(false);
  }, [host]);

  const activeLogoSrc =
    !failedAll && sourceIndex < logoCandidates.length
      ? logoCandidates[sourceIndex]
      : null;

  const advanceSource = () => {
    if (sourceIndex + 1 < logoCandidates.length) {
      setSourceIndex((prev) => prev + 1);
    } else {
      setFailedAll(true);
    }
  };

  if (activeLogoSrc) {
    return (
      <div
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-[#E5E5E2] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.03)] ${SIZE_CLASSES[size]} ${LOGO_PAD_CLASSES[size]}`}
      >
        <img
          src={activeLogoSrc}
          alt={name ? `${name} logo` : ''}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={advanceSource}
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth < 16 || img.naturalHeight < 16) {
              advanceSource();
            }
          }}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border font-mono font-medium tracking-tight select-none ${TONE_CLASSES[tone]} ${SIZE_CLASSES[size]}`}
    >
      {initials.slice(0, 2).toUpperCase()}
    </div>
  );
}
