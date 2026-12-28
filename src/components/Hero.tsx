import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Layers,
  Search,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import heroCloudsSrc from '../assets/images/halfmind_hero_clouds_1798493479010.jpg';
import type { AiApp } from '../types';
import { AppMonogram } from './AppMonogram';

interface HeroProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onJumpToDirectory: () => void;
  onJumpToTopDeals: () => void;
  onOpenPricing: () => void;
  onSelectApp: (appId: string) => void;
  apps: AiApp[];
  totalCategories: number;
}

const FLOATING_ICON_SPECS = [
  {
    id: 'chatgpt',
    fallbackInitials: 'GP',
    fallbackTone: 'cobalt' as const,
    posClass: 'top-[4%] left-[4%] sm:left-[7%]',
    animClass: 'hm-float-a',
    delay: '0s',
    frameBg: 'bg-white',
  },
  {
    id: 'canva-magic',
    fallbackInitials: 'CV',
    fallbackTone: 'cobalt' as const,
    posClass: 'top-[0%] left-[42%]',
    animClass: 'hm-float-b',
    delay: '0.6s',
    frameBg: 'bg-white',
  },
  {
    id: 'midjourney',
    fallbackInitials: 'MJ',
    fallbackTone: 'slate' as const,
    posClass: 'top-[6%] right-[0%] sm:right-[2%]',
    animClass: 'hm-float-c',
    delay: '1.1s',
    frameBg: 'bg-white',
  },
  {
    id: 'elevenlabs',
    fallbackInitials: 'EL',
    fallbackTone: 'graphite' as const,
    posClass: 'bottom-[24%] right-[0%]',
    animClass: 'hm-float-a',
    delay: '0.9s',
    frameBg: 'bg-white',
  },
  {
    id: 'runway',
    fallbackInitials: 'RW',
    fallbackTone: 'graphite' as const,
    posClass: 'bottom-[4%] right-[6%] sm:right-[10%]',
    animClass: 'hm-float-b',
    delay: '0.3s',
    frameBg: 'bg-[#0E0E10]',
  },
];

export function Hero({
  searchQuery,
  onSearchChange,
  onJumpToDirectory,
  onJumpToTopDeals,
  onOpenPricing,
  onSelectApp,
  apps,
  totalCategories,
}: HeroProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLFormElement>(null);
  const [robotFailed, setRobotFailed] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        inputRef.current?.blur();
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const instantMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return apps
      .filter((app) =>
        `${app.name} ${app.maker} ${app.category} ${app.tagline}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 6);
  }, [apps, searchQuery]);

  const apiCount = apps.filter((app) => app.hasApi).length;
  const totalPlans = useMemo(
    () => apps.reduce((sum, app) => sum + (app.plans?.length ?? 1), 0),
    [apps]
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setDropdownOpen(false);
    onJumpToDirectory();
  };

  return (
    <section className="relative overflow-hidden border-b border-[#DDD6FE] hm-animated-bg">
      {/* Generated dreamy 3D cloud & speed-arc backdrop */}
      {!bgFailed && (
        <img
          src={heroCloudsSrc}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-80"
        />
      )}

      {/* Soft left legibility veil so dark typography maintains crisp contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F5F3FF]/92 via-[#EEF2FF]/68 to-transparent lg:via-[#EEF2FF]/45"
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 pt-10 pb-10 sm:px-8 sm:pt-12 sm:pb-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-6">
          {/* Left Headline, CTA & Instant Search */}
          <div className="lg:col-span-6">
            <h1
              className="font-display text-[clamp(2.35rem,4.4vw,3.85rem)] leading-[1.03] font-extrabold tracking-tight text-[#0E0E10]"
              style={{ textWrap: 'balance' }}
            >
              <span className="block">Premium AI tools.</span>
              <span className="mt-1.5 inline-flex flex-wrap items-center rounded-2xl bg-gradient-to-r from-[#4C1D95] via-[#6D28D9] to-[#5B21B6] px-4 py-1 text-white shadow-[0_14px_30px_-10px_rgba(91,33,182,0.55)]">
                Half the&nbsp;
                <span className="text-[#FACC15]">price.</span>
              </span>
              <span className="mt-1.5 block">One platform.</span>
            </h1>

            <p className="mt-5 max-w-[46ch] text-base font-medium leading-relaxed text-[#242632] sm:text-lg">
              Chat. Create. Edit. Automate. Compare official retail rates and
              switch from standard discounts to{' '}
              <span className="font-display font-extrabold text-[#5B21B6]">
                50% OFF
              </span>
              .
            </p>

            {/* Primary CTA requested by user */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onJumpToTopDeals}
                className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#5B21B6] via-[#7C3AED] to-[#6D28D9] px-7 py-3 font-display text-sm font-bold tracking-wide text-white shadow-[0_14px_32px_-8px_rgba(109,40,217,0.65)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C1D95]"
              >
                <span>GET UP TO 50% OFF</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={onOpenPricing}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#5B21B6]/35 bg-white/85 px-5 py-3 text-sm font-semibold text-[#4C1D95] backdrop-blur-sm transition-colors duration-150 hover:border-[#5B21B6] hover:bg-white cursor-pointer whitespace-nowrap"
              >
                Compare all plans
              </button>
            </div>

            {/* Instant Search Bar */}
            <form
              ref={searchContainerRef}
              onSubmit={handleSubmit}
              className="relative mt-5 max-w-lg"
            >
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-4 h-4 w-4 text-[#5B21B6]"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder="Search AI tools… (e.g. ChatGPT, Canva, ElevenLabs)"
                  aria-label="Search AI apps"
                  aria-expanded={dropdownOpen && searchQuery.trim().length > 0}
                  className="h-12 w-full rounded-full border border-white/80 bg-white/95 pr-14 pl-11 text-sm text-[#0E0E10] shadow-[0_12px_28px_-14px_rgba(67,56,202,0.4)] placeholder:text-[#6B6E76] transition-colors duration-150 focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/25"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSearchChange('');
                      setDropdownOpen(false);
                    }}
                    aria-label="Clear search"
                    className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#5F6168] hover:bg-[#EDE9FE] hover:text-[#4C1D95] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <kbd
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 hidden rounded border border-[#E5E5E2] bg-[#FAF9F7] px-1.5 py-0.5 font-mono text-[11px] text-[#787B82] sm:inline-block"
                  >
                    /
                  </kbd>
                )}
              </div>

              {dropdownOpen && searchQuery.trim().length > 0 && (
                <div
                  role="listbox"
                  aria-label="Matching AI apps"
                  className="absolute inset-x-0 top-14 z-30 overflow-hidden rounded-2xl border border-[#DDD6FE] bg-white shadow-2xl"
                >
                  {instantMatches.length > 0 ? (
                    <>
                      <div className="divide-y divide-[#F0F0EC]">
                        {instantMatches.map((app) => (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => {
                              setDropdownOpen(false);
                              onSelectApp(app.id);
                            }}
                            className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#F5F3FF] cursor-pointer"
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
                                <p className="truncate text-xs text-[#6B6E76]">
                                  {app.category}
                                  {app.plans && app.plans.length > 0
                                    ? ` · ${app.plans.length} plans`
                                    : ''}
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 font-mono text-xs font-semibold text-[#5B21B6] tabular-nums">
                              {app.startingPriceLabel}
                            </span>
                          </button>
                        ))}
                      </div>
                      <button
                        type="submit"
                        className="flex w-full items-center justify-between border-t border-[#E5E5E2] bg-[#FAF9F7] px-4 py-2.5 text-xs font-medium text-[#0E0E10] hover:text-[#5B21B6] cursor-pointer"
                      >
                        <span>
                          Filter directory by “{searchQuery.trim()}”
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <p className="px-4 py-4 text-xs text-[#5F6168]">
                      No instant matches for “{searchQuery.trim()}”. Press Enter
                      to filter the full directory.
                    </p>
                  )}
                </div>
              )}
            </form>

            {/* Unboxed trust points */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#2E1065]">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-[#6D28D9]" aria-hidden="true" />
                Instant quotes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-[#059669]"
                  aria-hidden="true"
                />
                Official plan tiers
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CreditCard
                  className="h-3.5 w-3.5 text-[#2563EB]"
                  aria-hidden="true"
                />
                Payoneer checkout
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#7C3AED]"
                  aria-hidden="true"
                />
                50% off retail
              </span>
            </div>
          </div>

          {/* Right Animated 3D Robot & 10% -> 50% Transformation Stage */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto aspect-[16/11] w-full max-w-[660px] select-none sm:aspect-[16/10]">
              {/* Soft animated ambient radial glow behind robot & 50% tag */}
              <div
                aria-hidden="true"
                className="hm-glow-pulse pointer-events-none absolute top-[14%] right-[4%] h-[68%] w-[52%] rounded-full bg-[radial-gradient(circle,rgba(236,72,153,0.45)_0%,rgba(124,58,237,0.35)_45%,transparent_72%)] blur-2xl"
              />

              {/* Subtle 4-point twinkling sparkles */}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="hm-sparkle pointer-events-none absolute top-[14%] right-[35%] h-6 w-6 text-[#FDE047]"
                fill="currentColor"
              >
                <path d="M12 1l2.4 8.6L23 12l-8.6 2.4L12 23l-2.4-8.6L1 12l8.6-2.4L12 1z" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                style={{ animationDelay: '1.2s' }}
                className="hm-sparkle pointer-events-none absolute bottom-[22%] left-[22%] h-5 w-5 text-white/90"
                fill="currentColor"
              >
                <path d="M12 1l2.4 8.6L23 12l-8.6 2.4L12 23l-2.4-8.6L1 12l8.6-2.4L12 1z" />
              </svg>

              {/* Floating AI App Icon Tiles (real logos, clickable) */}
              {FLOATING_ICON_SPECS.map((spec) => {
                const app = apps.find((a) => a.id === spec.id);
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => onSelectApp(spec.id)}
                    aria-label={app ? `Open ${app.name}` : spec.id}
                    style={{ animationDelay: spec.delay }}
                    className={`${spec.posClass} ${spec.animClass} absolute z-20 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/75 ${spec.frameBg} p-1.5 shadow-[0_14px_28px_-8px_rgba(30,27,75,0.45)] transition-shadow hover:shadow-[0_18px_36px_-6px_rgba(250,204,21,0.55)] cursor-pointer sm:h-14 sm:w-14`}
                  >
                    <AppMonogram
                      initials={app?.initials ?? spec.fallbackInitials}
                      tone={app?.accentTone ?? spec.fallbackTone}
                      size="md"
                      website={app?.website}
                      name={app?.name ?? spec.id}
                    />
                  </button>
                );
              })}

              {/* 3D Robot Mascot — waving & pointing at the 50% OFF tag */}
              <div className="hm-robot-wave pointer-events-none absolute bottom-[12%] left-[12%] z-10 w-[50%] sm:left-[13%] sm:w-[47%]">
                {!robotFailed ? (
                  <img
                    src="/assets/halfmind_robot_cutout.png"
                    alt="Friendly 3D HalfMind robot waving hello and pointing at the 50% OFF tag"
                    referrerPolicy="no-referrer"
                    onError={() => setRobotFailed(true)}
                    className="h-auto w-full object-contain drop-shadow-[0_22px_32px_rgba(30,27,75,0.45)]"
                  />
                ) : (
                  <div className="flex aspect-square items-center justify-center rounded-3xl bg-white/90 text-center shadow-xl">
                    <span className="font-display text-2xl font-extrabold text-[#5B21B6]">
                      HalfMind
                    </span>
                  </div>
                )}
                {/* Glowing pointing fingertip spark */}
                <span
                  aria-hidden="true"
                  className="hm-hand-spark absolute top-[53%] -right-[3%] h-5 w-5 rounded-full bg-[radial-gradient(circle,#FEF08A_0%,#FACC15_45%,transparent_75%)]"
                />
              </div>

              {/* 10% OFF Crossed-Out Tag */}
              <div className="hm-tag-recoil absolute bottom-[15%] left-[0%] z-20 w-[26%] sm:left-[2%] sm:w-[24%]">
                <div className="relative overflow-hidden rounded-2xl border-2 border-[#DDD6FE] bg-white px-2 py-3 text-center shadow-[0_18px_36px_-10px_rgba(30,27,75,0.45)] sm:px-3 sm:py-4">
                  <p className="font-display text-[clamp(1.25rem,2.6vw,2.15rem)] leading-none font-black tracking-tight text-[#1E1B4B] tabular-nums">
                    10%
                  </p>
                  <p className="mt-0.5 font-display text-[clamp(0.75rem,1.4vw,1.1rem)] leading-none font-extrabold tracking-wide text-[#4C1D95]">
                    OFF
                  </p>
                  {/* Animated red slash crossing out 10% OFF */}
                  <svg
                    viewBox="0 0 120 80"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    preserveAspectRatio="none"
                  >
                    <line
                      x1="14"
                      y1="68"
                      x2="106"
                      y2="14"
                      stroke="#EF4444"
                      strokeWidth="7"
                      strokeLinecap="round"
                      className="hm-slash-draw"
                    />
                  </svg>
                </div>
              </div>

              {/* Animated Glowing Golden Arrow moving from 10% → 50% */}
              <svg
                viewBox="0 0 260 110"
                aria-hidden="true"
                className="hm-arrow-sweep pointer-events-none absolute bottom-[5%] left-[19%] z-20 w-[44%] sm:bottom-[6%] sm:left-[20%] sm:w-[43%]"
                fill="none"
              >
                <defs>
                  <linearGradient id="hmGoldArrow" x1="0" y1="80" x2="250" y2="20" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F59E0B" />
                    <stop offset="52%" stopColor="#FDE047" />
                    <stop offset="100%" stopColor="#FB923C" />
                  </linearGradient>
                  <linearGradient id="hmGoldTrail" x1="0" y1="80" x2="240" y2="20" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                    <stop offset="60%" stopColor="#FEF9C3" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
                  </linearGradient>
                </defs>
                {/* Solid curved glossy arrow body */}
                <path
                  d="M12 88 C78 96, 148 76, 198 44 L184 26 L248 24 L222 82 L212 63 C156 102, 78 112, 12 88 Z"
                  fill="url(#hmGoldArrow)"
                  stroke="#FFF7ED"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                {/* Moving light streak along curve */}
                <path
                  d="M22 88 C86 96, 148 78, 206 42"
                  stroke="url(#hmGoldTrail)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  className="hm-arrow-stream"
                />
              </svg>

              {/* Glowing Swinging 50% OFF Tag with Crown */}
              <button
                type="button"
                onClick={onOpenPricing}
                aria-label="Explore 50% off official AI plan pricing"
                className="hm-tag-swing absolute top-[18%] right-[6%] z-20 w-[39%] cursor-pointer sm:right-[7%] sm:w-[37%] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FDE047]"
              >
                {/* Golden crown perched on top */}
                <svg
                  viewBox="0 0 84 44"
                  aria-hidden="true"
                  className="mx-auto -mb-3.5 h-10 w-16 drop-shadow-[0_6px_12px_rgba(250,204,21,0.65)] sm:h-12 sm:w-20"
                >
                  <defs>
                    <linearGradient id="hmCrown" x1="0" y1="0" x2="84" y2="44" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#FEF08A" />
                      <stop offset="0.5" stopColor="#FACC15" />
                      <stop offset="1" stopColor="#D97706" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M8 38 L4 12 L25 25 L42 6 L59 25 L80 12 L76 38 Z"
                    fill="url(#hmCrown)"
                    stroke="#FFFBEB"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <rect x="8" y="34" width="68" height="6" rx="3" fill="#B45309" />
                  <circle cx="42" cy="6" r="4" fill="#FEF9C3" />
                  <circle cx="5" cy="12" r="3" fill="#FEF08A" />
                  <circle cx="79" cy="12" r="3" fill="#FEF08A" />
                </svg>

                {/* Glowing 3D Discount Card */}
                <div className="relative overflow-hidden rounded-[1.5rem] border-[3px] border-[#F472B6] bg-gradient-to-br from-[#9333EA] via-[#7C3AED] to-[#4F46E5] px-3 py-5 text-center shadow-[0_0_32px_rgba(232,121,249,0.75),0_20px_42px_-8px_rgba(49,46,129,0.65)] transition-transform duration-150 hover:scale-[1.04] sm:px-4 sm:py-6">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.32),transparent_55%)]"
                  />
                  <p className="relative font-display text-[clamp(2.2rem,4.6vw,3.9rem)] leading-none font-black tracking-tight text-[#FDE047] drop-shadow-[0_4px_0_rgba(120,53,15,0.75)] tabular-nums">
                    50%
                  </p>
                  <p className="relative mt-1 font-display text-[clamp(1.1rem,2vw,1.65rem)] leading-none font-extrabold tracking-wide text-white drop-shadow-[0_2px_0_rgba(49,46,129,0.7)]">
                    OFF
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Clean full-width 4-metric proof bar (all live computed counts) */}
        <dl className="mt-8 grid grid-cols-2 divide-y divide-[#EDE9FE] rounded-2xl border border-white/85 bg-white/92 px-6 py-4 shadow-[0_14px_34px_-16px_rgba(49,46,129,0.3)] backdrop-blur-sm sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="flex items-center gap-3 pb-3 sm:justify-center sm:pb-0 sm:pr-4">
            <Layers className="h-5 w-5 shrink-0 text-[#6D28D9]" aria-hidden="true" />
            <div>
              <dd className="font-mono text-xl font-bold leading-none text-[#0E0E10] tabular-nums">
                {apps.length}
              </dd>
              <dt className="mt-0.5 text-xs text-[#5F6168]">AI apps indexed</dt>
            </div>
          </div>
          <div className="flex items-center gap-3 pb-3 pl-4 sm:justify-center sm:px-4 sm:pb-0">
            <Zap className="h-5 w-5 shrink-0 text-[#D97706]" aria-hidden="true" />
            <div>
              <dd className="font-mono text-xl font-bold leading-none text-[#0E0E10] tabular-nums">
                {totalPlans}
              </dd>
              <dt className="mt-0.5 text-xs text-[#5F6168]">Plans compared</dt>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-3 sm:justify-center sm:px-4 sm:pt-0">
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-[#059669]"
              aria-hidden="true"
            />
            <div>
              <dd className="font-mono text-xl font-bold leading-none text-[#0E0E10] tabular-nums">
                {totalCategories}
              </dd>
              <dt className="mt-0.5 text-xs text-[#5F6168]">Modality hubs</dt>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-3 pl-4 sm:justify-center sm:pl-4 sm:pt-0">
            <ShieldCheck
              className="h-5 w-5 shrink-0 text-[#2563EB]"
              aria-hidden="true"
            />
            <div>
              <dd className="font-mono text-xl font-bold leading-none text-[#0E0E10] tabular-nums">
                {apiCount}
              </dd>
              <dt className="mt-0.5 text-xs text-[#5F6168]">API-ready tools</dt>
            </div>
          </div>
        </dl>
      </div>
    </section>
  );
}
