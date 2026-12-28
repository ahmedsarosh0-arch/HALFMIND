import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ALL_CATEGORIES } from '../data/apps';
import type { AiApp, AppCategory, PricingModel } from '../types';

interface SubmitAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddApp: (app: AiApp) => void;
}

export function SubmitAppModal({
  isOpen,
  onClose,
  onAddApp,
}: SubmitAppModalProps) {
  const [name, setName] = useState('');
  const [maker, setMaker] = useState('');
  const [website, setWebsite] = useState('');
  const [category, setCategory] = useState<AppCategory>('Video & Cinema');
  const [pricingModel, setPricingModel] = useState<PricingModel>('Freemium');
  const [startingPrice, setStartingPrice] = useState('From $15/mo');
  const [tagline, setTagline] = useState('');
  const [hasApi, setHasApi] = useState(false);
  const [isOpenSource, setIsOpenSource] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanTagline = tagline.trim();
    const rawUrl = website.trim();

    if (!cleanName || !cleanTagline || !rawUrl) {
      setError('Please enter an app name, official URL, and short summary.');
      return;
    }

    let normalizedUrl = rawUrl;
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    try {
      new URL(normalizedUrl);
    } catch {
      setError('Please enter a valid website URL.');
      return;
    }

    const words = cleanName.split(/\s+/);
    const initials =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`
        : cleanName.slice(0, 2);

    const priceMatch = startingPrice.match(/\d+(\.\d+)?/);
    const numericPrice =
      pricingModel === 'Free'
        ? 0
        : priceMatch
          ? Number.parseFloat(priceMatch[0])
          : null;

    const newApp: AiApp = {
      id: `custom-${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
      name: cleanName,
      initials: initials.toUpperCase(),
      maker: maker.trim() || cleanName,
      category,
      tagline: cleanTagline,
      description: cleanTagline,
      bestFor: [category],
      features: [
        'Added to your local HalfMind directory',
        hasApi ? 'Offers public API access' : 'Browser or app workflow',
      ],
      pricingModel,
      startingPriceLabel:
        pricingModel === 'Free'
          ? 'Free'
          : startingPrice.trim() || 'See pricing',
      startingPriceMonthlyUsd: numericPrice,
      hasFreeTier: pricingModel !== 'Paid',
      freeTierSummary:
        pricingModel === 'Free'
          ? 'Free access.'
          : pricingModel === 'Freemium'
            ? 'Includes free tier or starter credits.'
            : 'Paid subscription or usage billing.',
      hasApi,
      isOpenSource,
      platforms: hasApi ? ['Web', 'API'] : ['Web'],
      founded: new Date().getFullYear(),
      website: normalizedUrl,
      accentTone: 'cobalt',
      isUserSubmitted: true,
    };

    onAddApp(newApp);
    setName('');
    setMaker('');
    setWebsite('');
    setStartingPrice('From $15/mo');
    setTagline('');
    setHasApi(false);
    setIsOpenSource(false);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-[#E5E5E2] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5E5E2] px-6 py-4">
          <h2
            id="submit-modal-title"
            className="font-display text-lg font-semibold text-[#0E0E10]"
          >
            Submit an AI App
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close submission form"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#5F6168] hover:bg-[#F3F3F0] hover:text-[#0E0E10] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <p className="text-xs text-[#5F6168]">
            Submitted apps appear immediately in your local directory, search,
            and comparisons (stored in your browser).
          </p>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-[#F1D0D0] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
            >
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-[#0E0E10]">
                App name *
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Runway"
                className="mt-1.5 h-10 w-full rounded-md border border-[#D8D8D4] px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#0E0E10]">
                Maker / Company
              </span>
              <input
                type="text"
                value={maker}
                onChange={(e) => setMaker(e.target.value)}
                placeholder="e.g. Runway AI, Inc."
                className="mt-1.5 h-10 w-full rounded-md border border-[#D8D8D4] px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-[#0E0E10]">
              Official website *
            </span>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://example.com"
              className="mt-1.5 h-10 w-full rounded-md border border-[#D8D8D4] px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-[#0E0E10]">
                Category
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AppCategory)}
                className="mt-1.5 h-10 w-full rounded-md border border-[#D8D8D4] bg-white px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              >
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#0E0E10]">
                Pricing
              </span>
              <select
                value={pricingModel}
                onChange={(e) => setPricingModel(e.target.value as PricingModel)}
                className="mt-1.5 h-10 w-full rounded-md border border-[#D8D8D4] bg-white px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              >
                <option value="Free">Free</option>
                <option value="Freemium">Freemium</option>
                <option value="Paid">Paid</option>
              </select>
            </label>
          </div>

          {pricingModel !== 'Free' && (
            <label className="block">
              <span className="text-xs font-medium text-[#0E0E10]">
                Starting price note
              </span>
              <input
                type="text"
                value={startingPrice}
                onChange={(e) => setStartingPrice(e.target.value)}
                placeholder="From $15/mo"
                className="mt-1.5 h-10 w-full rounded-md border border-[#D8D8D4] px-3 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </label>
          )}

          <label className="block">
            <span className="text-xs font-medium text-[#0E0E10]">
              Short description *
            </span>
            <textarea
              rows={2}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Summarize what this app makes in one crisp sentence."
              className="mt-1.5 w-full rounded-md border border-[#D8D8D4] px-3 py-2 text-sm text-[#0E0E10] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </label>

          <div className="flex flex-wrap items-center gap-6 pt-1 text-sm text-[#3D3F45]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hasApi}
                onChange={(e) => setHasApi(e.target.checked)}
                className="h-4 w-4 rounded border-[#D8D8D4] accent-[#1D4ED8]"
              />
              Public API available
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isOpenSource}
                onChange={(e) => setIsOpenSource(e.target.checked)}
                className="h-4 w-4 rounded border-[#D8D8D4] accent-[#1D4ED8]"
              />
              Open source
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E5E5E2] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-md border border-[#D8D8D4] bg-white px-4 text-sm font-medium text-[#0E0E10] hover:bg-[#F6F6F4] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-md bg-[#1D4ED8] px-5 text-sm font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              Add to directory
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
