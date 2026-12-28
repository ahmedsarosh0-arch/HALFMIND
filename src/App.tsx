import { useEffect, useMemo, useState } from 'react';
import { AboutView } from './components/AboutView';
import { AppDetailDrawer } from './components/AppDetailDrawer';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { CategoryLandingPage } from './components/CategoryLandingPage';
import { CategorySpotlights } from './components/CategorySpotlights';
import { CollectionsView } from './components/CollectionsView';
import { CompareTray } from './components/CompareTray';
import { CompareView } from './components/CompareView';
import { DirectorySection } from './components/DirectorySection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InteractiveStackPlanner } from './components/InteractiveStackPlanner';
import { OrdersView } from './components/OrdersView';
import { PricingComparePage } from './components/PricingComparePage';
import { SavedView } from './components/SavedView';
import { SubmitAppModal } from './components/SubmitAppModal';
import { TopDealsSection } from './components/TopDealsSection';
import { ALL_CATEGORIES, INITIAL_APPS } from './data/apps';
import { buildPlansForApp } from './data/appPlans';
import {
  CATEGORY_HUBS,
  getHubByCategory,
  getHubBySlug,
} from './data/categoryHubs';
import type {
  ActivePage,
  AiApp,
  AppCategory,
  CartItem,
  OrderStatus,
  PayoneerBankDetails,
  PaymentOrder,
  PricingModel,
  SortOption,
  ViewMode,
} from './types';
import {
  DEFAULT_PAYONEER_DETAILS,
  isPayoneerConfigured,
} from './utils/payment';

const STORAGE_KEYS = {
  saved: 'modality_saved_ids_v1',
  compare: 'modality_compare_ids_v1',
  userApps: 'modality_user_apps_v1',
  cart: 'modality_cart_items_v1',
  orders: 'modality_payoneer_orders_v1',
  bankDetails: 'modality_payoneer_link_v2',
} as const;

function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('directory');
  const [activeHubSlug, setActiveHubSlug] = useState<string>(
    CATEGORY_HUBS[0].slug
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AppCategory | 'All'>(
    'All'
  );
  const [selectedPricing, setSelectedPricing] = useState<PricingModel | 'All'>(
    'All'
  );
  const [requireApi, setRequireApi] = useState(false);
  const [requireOpenSource, setRequireOpenSource] = useState(false);
  const [onlyPackages, setOnlyPackages] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readLocalStorage<string[]>(STORAGE_KEYS.saved, [])
  );
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    readLocalStorage<string[]>(STORAGE_KEYS.compare, [])
  );
  const [userApps, setUserApps] = useState<AiApp[]>(() =>
    readLocalStorage<AiApp[]>(STORAGE_KEYS.userApps, [])
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readLocalStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [orders, setOrders] = useState<PaymentOrder[]>(() =>
    readLocalStorage<PaymentOrder[]>(STORAGE_KEYS.orders, [])
  );
  const [bankDetails, setBankDetails] = useState<PayoneerBankDetails>(() => {
    const stored = readLocalStorage<PayoneerBankDetails | null>(
      STORAGE_KEYS.bankDetails,
      null
    );
    if (stored && isPayoneerConfigured(stored)) {
      return stored;
    }
    return DEFAULT_PAYONEER_DETAILS;
  });

  const [detailAppId, setDetailAppId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [ordersTab, setOrdersTab] = useState<'orders' | 'bank'>('orders');
  const [submitOpen, setSubmitOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.compare,
        JSON.stringify(compareIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [compareIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.userApps,
        JSON.stringify(userApps)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [userApps]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.bankDetails,
        JSON.stringify(bankDetails)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [bankDetails]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const allApps = useMemo(
    () => [
      ...userApps.map((app) =>
        app.plans && app.plans.length > 0
          ? app
          : { ...app, plans: buildPlansForApp(app) }
      ),
      ...INITIAL_APPS,
    ],
    [userApps]
  );

  // Hash deep-linking for shareable SEO URLs (#hub=audio, #pricing, #compare, #app=elevenlabs)
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace(/^#/, '').trim();
      if (!hash) return;
      const validPages: ActivePage[] = [
        'directory',
        'pricing',
        'collections',
        'compare',
        'saved',
        'orders',
        'about',
      ];
      if (hash.startsWith('hub=')) {
        const slug = hash.slice(4);
        const hub = getHubBySlug(slug);
        if (hub) {
          setActiveHubSlug(hub.slug);
          setActivePage('hub');
        }
      } else if (hash.startsWith('app=')) {
        const targetId = hash.slice(4);
        if (targetId) setDetailAppId(targetId);
      } else if (validPages.includes(hash as ActivePage)) {
        setActivePage(hash as ActivePage);
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  // Dynamic per-page SEO title, description, canonical link, and OpenGraph tags
  useEffect(() => {
    const appObj = detailAppId
      ? allApps.find((a) => a.id === detailAppId)
      : undefined;
    const activeHub =
      activePage === 'hub'
        ? getHubBySlug(activeHubSlug) ?? CATEGORY_HUBS[0]
        : undefined;

    const pageTitles: Record<ActivePage, string> = {
      directory: 'HalfMind – AI Apps Directory & 50% Off Plans',
      hub: activeHub?.seoTitle ?? 'AI Categories – HalfMind',
      pricing: 'Pricing Comparison (50% Off All Plans) – HalfMind',
      collections: 'Curated AI App Stacks – HalfMind',
      compare: 'Compare AI Apps Side by Side – HalfMind',
      saved: 'Saved AI Toolkit – HalfMind',
      orders: 'Orders & Payoneer Checkout – HalfMind',
      about: 'About HalfMind – AI Apps Directory',
    };

    const nextTitle = appObj
      ? `${appObj.name} Plans (50% Off) – HalfMind`
      : pageTitles[activePage];
    const nextDescription = appObj
      ? `Compare ${appObj.name} plans and pricing at 50% off official monthly rates on HalfMind.`
      : activeHub
        ? activeHub.seoDescription
        : 'Compare 100+ AI apps and plans including ElevenLabs, HeyGen, Higgsfield, Runway, Midjourney, and ChatGPT. Browse multi-tier plans at 50% off official rates.';

    document.title = nextTitle;

    const baseUrl = window.location.origin + window.location.pathname;
    const fullUrl = appObj
      ? `${baseUrl}#app=${encodeURIComponent(appObj.id)}`
      : activePage === 'hub' && activeHub
        ? `${baseUrl}#hub=${encodeURIComponent(activeHub.slug)}`
        : activePage === 'directory'
          ? baseUrl
          : `${baseUrl}#${activePage}`;

    let canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]'
    );
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = fullUrl;

    const descMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );
    if (descMeta) descMeta.content = nextDescription;

    const ogTitle = document.querySelector<HTMLMetaElement>(
      'meta[property="og:title"]'
    );
    if (ogTitle) ogTitle.content = nextTitle;

    const ogDesc = document.querySelector<HTMLMetaElement>(
      'meta[property="og:description"]'
    );
    if (ogDesc) ogDesc.content = nextDescription;

    let ogUrl = document.querySelector<HTMLMetaElement>(
      'meta[property="og:url"]'
    );
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = fullUrl;
  }, [activePage, activeHubSlug, detailAppId, allApps]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const app of allApps) {
      counts[app.category] = (counts[app.category] ?? 0) + 1;
    }
    return counts;
  }, [allApps]);

  const packageCount = useMemo(
    () => allApps.filter((app) => app.isCatalogPackage).length,
    [allApps]
  );

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = allApps.filter((app) => {
      if (selectedCategory !== 'All' && app.category !== selectedCategory) {
        return false;
      }
      if (selectedPricing !== 'All' && app.pricingModel !== selectedPricing) {
        return false;
      }
      if (requireApi && !app.hasApi) return false;
      if (requireOpenSource && !app.isOpenSource) return false;
      if (onlyPackages && !app.isCatalogPackage) return false;

      if (!q) return true;
      const haystack = [
        app.name,
        app.maker,
        app.category,
        app.tagline,
        app.description,
        ...app.bestFor,
        ...app.features,
        ...app.platforms,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...list];
    if (sortBy === 'featured') {
      sorted.sort((a, b) => {
        if (a.isUserSubmitted && !b.isUserSubmitted) return -1;
        if (!a.isUserSubmitted && b.isUserSubmitted) return 1;
        const ra = a.featuredRank ?? 999;
        const rb = b.featuredRank ?? 999;
        if (ra !== rb) return ra - rb;
        return a.name.localeCompare(b.name);
      });
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => {
        const pa = a.startingPriceMonthlyUsd ?? Number.POSITIVE_INFINITY;
        const pb = b.startingPriceMonthlyUsd ?? Number.POSITIVE_INFINITY;
        if (pa !== pb) return pa - pb;
        return a.name.localeCompare(b.name);
      });
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => {
        if (b.founded !== a.founded) return b.founded - a.founded;
        return a.name.localeCompare(b.name);
      });
    }
    return sorted;
  }, [
    allApps,
    searchQuery,
    selectedCategory,
    selectedPricing,
    requireApi,
    requireOpenSource,
    onlyPackages,
    sortBy,
  ]);

  const activeDetailApp = useMemo(
    () => allApps.find((app) => app.id === detailAppId) ?? null,
    [allApps, detailAppId]
  );

  const similarApps = useMemo(() => {
    if (!activeDetailApp) return [];
    return allApps
      .filter(
        (app) =>
          app.category === activeDetailApp.category &&
          app.id !== activeDetailApp.id
      )
      .slice(0, 4);
  }, [allApps, activeDetailApp]);

  const comparedApps = useMemo(
    () =>
      compareIds
        .map((id) => allApps.find((app) => app.id === id))
        .filter((app): app is AiApp => Boolean(app)),
    [allApps, compareIds]
  );

  const savedApps = useMemo(
    () =>
      savedIds
        .map((id) => allApps.find((app) => app.id === id))
        .filter((app): app is AiApp => Boolean(app)),
    [allApps, savedIds]
  );

  const scrollToDirectory = () => {
    setActivePage('directory');
    window.setTimeout(() => {
      const target = document.getElementById('directory');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleOpenHub = (slug: string) => {
    const target = getHubBySlug(slug);
    if (!target) return;
    setActiveHubSlug(target.slug);
    setActivePage('hub');
    window.history.replaceState(null, '', `#hub=${target.slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (category: AppCategory) => {
    const hub = getHubByCategory(category);
    if (hub) {
      handleOpenHub(hub.slug);
      return;
    }
    setSelectedCategory(category);
    scrollToDirectory();
  };

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [id, ...prev];
      setNotice(exists ? 'Removed from saved list' : 'Saved to your toolkit');
      return next;
    });
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        setNotice('You can compare up to 4 apps at a time');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleCompareStack = (ids: string[]) => {
    setCompareIds(ids.slice(0, 4));
    setActivePage('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveStack = (ids: string[]) => {
    setSavedIds((prev) => {
      const merged = new Set([...ids, ...prev]);
      return Array.from(merged);
    });
    setNotice('Saved collection to your toolkit');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedPricing('All');
    setRequireApi(false);
    setRequireOpenSource(false);
    setOnlyPackages(false);
    setSortBy('featured');
  };

  const handleAddUserApp = (app: AiApp) => {
    setUserApps((prev) => [app, ...prev]);
    setActivePage('directory');
    handleResetFilters();
    setNotice(`Added ${app.name} to your directory`);
    window.setTimeout(() => {
      const target = document.getElementById('directory');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleDeleteUserApp = (id: string) => {
    setUserApps((prev) => prev.filter((app) => app.id !== id));
    setSavedIds((prev) => prev.filter((item) => item !== id));
    setCompareIds((prev) => prev.filter((item) => item !== id));
    setNotice('Removed custom submission');
  };

  const handleResetUserApps = () => {
    const customIds = new Set(userApps.map((a) => a.id));
    setUserApps([]);
    setSavedIds((prev) => prev.filter((id) => !customIds.has(id)));
    setCompareIds((prev) => prev.filter((id) => !customIds.has(id)));
    setCart((prev) => prev.filter((item) => !customIds.has(item.appId)));
    setNotice('Custom submissions cleared');
  };

  const cartIds = useMemo(
    () => Array.from(new Set(cart.map((item) => item.appId))),
    [cart]
  );
  const cartPlanIds = useMemo(
    () =>
      cart
        .map((item) => item.planId)
        .filter((pid): pid is string => Boolean(pid)),
    [cart]
  );
  const cartTotalCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleAddToCart = (appId: string, planId?: string) => {
    const target = allApps.find((a) => a.id === appId);
    if (!target) return;

    const plans = target.plans ?? [];
    const chosenPlan = planId
      ? plans.find((p) => p.id === planId)
      : plans.find(
          (p) =>
            p.recommended &&
            typeof p.halfMonthlyUsd === 'number' &&
            p.halfMonthlyUsd > 0
        ) ??
        plans.find(
          (p) => typeof p.halfMonthlyUsd === 'number' && p.halfMonthlyUsd > 0
        );

    const authoritativePrice = chosenPlan
      ? chosenPlan.halfMonthlyUsd
      : target.halfPriceUsd;
    if (!(typeof authoritativePrice === 'number' && authoritativePrice > 0)) {
      return;
    }

    const resolvedPlanId = chosenPlan?.id;
    const resolvedPlanName = chosenPlan?.name ?? target.officialPlanName ?? 'Standard';

    setCart((prev) => {
      const existing = prev.find(
        (i) => i.appId === appId && (i.planId ?? undefined) === resolvedPlanId
      );
      if (existing) {
        return prev.map((i) =>
          i.appId === appId && (i.planId ?? undefined) === resolvedPlanId
            ? { ...i, quantity: Math.min(99, i.quantity + 1) }
            : i
        );
      }
      return [
        ...prev,
        {
          appId,
          planId: resolvedPlanId,
          planName: resolvedPlanName,
          quantity: 1,
        },
      ];
    });
    setNotice(`Added ${target.name} (${resolvedPlanName}) to cart`);
  };

  const handleAddStackToCart = (
    entries: { appId: string; planId?: string }[]
  ) => {
    if (entries.length === 0) return;
    setCart((prev) => {
      const next = [...prev];
      for (const entry of entries) {
        const target = allApps.find((a) => a.id === entry.appId);
        if (!target) continue;
        const plan = entry.planId
          ? target.plans?.find((p) => p.id === entry.planId)
          : undefined;
        const price = plan ? plan.halfMonthlyUsd : target.halfPriceUsd;
        if (!(typeof price === 'number' && price > 0)) continue;
        const resolvedPlanId = plan?.id;
        const resolvedPlanName =
          plan?.name ?? target.officialPlanName ?? 'Standard';
        const idx = next.findIndex(
          (i) =>
            i.appId === entry.appId &&
            (i.planId ?? undefined) === resolvedPlanId
        );
        if (idx >= 0) {
          next[idx] = {
            ...next[idx],
            quantity: Math.min(99, next[idx].quantity + 1),
          };
        } else {
          next.push({
            appId: entry.appId,
            planId: resolvedPlanId,
            planName: resolvedPlanName,
            quantity: 1,
          });
        }
      }
      return next;
    });
    setCartOpen(true);
    setNotice(
      `Added ${entries.length} ${entries.length === 1 ? 'plan' : 'plans'} to your cart`
    );
  };

  const handleUpdateCartQty = (appId: string, qty: number, planId?: string) => {
    const clamped = Math.max(1, Math.min(99, Math.floor(qty)));
    setCart((prev) =>
      prev.map((i) =>
        i.appId === appId && i.planId === planId
          ? { ...i, quantity: clamped }
          : i
      )
    );
  };

  const handleRemoveCartItem = (appId: string, planId?: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.appId === appId && i.planId === planId))
    );
  };

  const handlePlaceOrder = (order: PaymentOrder) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setNotice(`Order ${order.id} submitted (pending verification)`);
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    setNotice(`Order ${orderId} marked ${status}`);
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    setNotice(`Deleted order ${orderId}`);
  };

  return (
    <div
      className={`flex min-h-screen flex-col bg-white text-[#0E0E10] ${
        activePage !== 'compare' && comparedApps.length > 0 ? 'pb-16' : ''
      }`}
    >
      <Header
        activePage={activePage}
        onNavigate={(page) => {
          if (page === 'orders') setOrdersTab('orders');
          setActivePage(page);
        }}
        onOpenCart={() => setCartOpen(true)}
        cartCount={cartTotalCount}
        compareCount={comparedApps.length}
        savedCount={savedApps.length}
        ordersCount={orders.length}
      />

      <main className="flex-1">
        {activePage === 'directory' && (
          <>
            <Hero
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onJumpToDirectory={scrollToDirectory}
              onJumpToTopDeals={() => {
                document
                  .getElementById('top-deals')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              onOpenPricing={() => {
                setActivePage('pricing');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSelectApp={setDetailAppId}
              apps={allApps}
              totalCategories={ALL_CATEGORIES.length}
            />
            <TopDealsSection
              apps={allApps}
              onSelectApp={setDetailAppId}
              onViewAllPricing={() => {
                setActivePage('pricing');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <CategorySpotlights
              apps={allApps}
              onSelectCategory={handleSelectCategory}
            />
            <InteractiveStackPlanner
              apps={allApps}
              onAddStackToCart={handleAddStackToCart}
              onSelectApp={setDetailAppId}
            />
            <DirectorySection
              apps={filteredApps}
              allAppsCount={allApps.length}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedPricing={selectedPricing}
              onPricingChange={setSelectedPricing}
              requireApi={requireApi}
              onToggleApi={() => setRequireApi((prev) => !prev)}
              requireOpenSource={requireOpenSource}
              onToggleOpenSource={() => setRequireOpenSource((prev) => !prev)}
              onlyPackages={onlyPackages}
              onTogglePackages={() => setOnlyPackages((prev) => !prev)}
              packageCount={packageCount}
              sortBy={sortBy}
              onSortChange={setSortBy}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              compareIds={compareIds}
              onToggleCompare={handleToggleCompare}
              cartIds={cartIds}
              onAddToCart={handleAddToCart}
              onSelectApp={setDetailAppId}
              onResetFilters={handleResetFilters}
              categoryCounts={categoryCounts}
            />
            <FaqSection />
          </>
        )}

        {activePage === 'hub' && (
          <CategoryLandingPage
            hub={getHubBySlug(activeHubSlug) ?? CATEGORY_HUBS[0]}
            allApps={allApps}
            savedIds={savedIds}
            compareIds={compareIds}
            cartIds={cartIds}
            onSwitchHub={handleOpenHub}
            onBackHome={() => {
              setActivePage('directory');
              window.history.replaceState(null, '', window.location.pathname);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectApp={setDetailAppId}
            onToggleSave={handleToggleSave}
            onToggleCompare={handleToggleCompare}
            onCompareStack={handleCompareStack}
            onAddToCart={handleAddToCart}
          />
        )}

        {activePage === 'pricing' && (
          <PricingComparePage
            apps={allApps}
            cartIds={cartIds}
            cartPlanIds={cartPlanIds}
            onAddToCart={handleAddToCart}
            onSelectApp={setDetailAppId}
          />
        )}

        {activePage === 'orders' && (
          <OrdersView
            key={ordersTab}
            orders={orders}
            bankDetails={bankDetails}
            initialTab={ordersTab}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onDeleteOrder={handleDeleteOrder}
            onSaveBankDetails={(details) => {
              setBankDetails(details);
              setNotice('Payoneer receiving details saved');
            }}
            onBrowseDirectory={scrollToDirectory}
          />
        )}

        {activePage === 'collections' && (
          <CollectionsView
            apps={allApps}
            savedIds={savedIds}
            onSelectApp={setDetailAppId}
            onCompareStack={handleCompareStack}
            onSaveStack={handleSaveStack}
          />
        )}

        {activePage === 'compare' && (
          <CompareView
            allApps={allApps}
            selectedIds={compareIds}
            onAddApp={handleToggleCompare}
            onRemoveApp={handleToggleCompare}
            onLoadPreset={(ids) => setCompareIds(ids.slice(0, 4))}
            onClearAll={() => setCompareIds([])}
            onSelectApp={setDetailAppId}
          />
        )}

        {activePage === 'saved' && (
          <SavedView
            savedApps={savedApps}
            onRemoveSaved={handleToggleSave}
            onCompareStack={handleCompareStack}
            onSelectApp={setDetailAppId}
            onBrowseDirectory={scrollToDirectory}
          />
        )}

        {activePage === 'about' && (
          <AboutView
            onBrowseDirectory={scrollToDirectory}
            onOpenSubmit={() => setSubmitOpen(true)}
          />
        )}
      </main>

      <Footer
        onNavigate={(page) => {
          setActivePage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectCategory={handleSelectCategory}
        onOpenSubmit={() => setSubmitOpen(true)}
        hasUserApps={userApps.length > 0}
        onResetUserApps={handleResetUserApps}
      />

      {activePage !== 'compare' && (
        <CompareTray
          apps={comparedApps}
          onRemove={handleToggleCompare}
          onClear={() => setCompareIds([])}
          onOpenCompare={() => {
            setActivePage('compare');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      <AppDetailDrawer
        app={activeDetailApp}
        similarApps={similarApps}
        isSaved={activeDetailApp ? savedIds.includes(activeDetailApp.id) : false}
        isCompared={
          activeDetailApp ? compareIds.includes(activeDetailApp.id) : false
        }
        compareFull={compareIds.length >= 4}
        inCart={
          activeDetailApp ? cartIds.includes(activeDetailApp.id) : false
        }
        cartPlanIds={cartPlanIds}
        onClose={() => setDetailAppId(null)}
        onToggleSave={handleToggleSave}
        onToggleCompare={handleToggleCompare}
        onAddToCart={handleAddToCart}
        onSelectApp={setDetailAppId}
        onDeleteUserApp={handleDeleteUserApp}
      />

      <CartCheckoutDrawer
        isOpen={cartOpen}
        cart={cart}
        apps={allApps}
        bankDetails={bankDetails}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
        onOpenBankSettings={() => {
          setOrdersTab('bank');
          setActivePage('orders');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onViewOrders={() => {
          setOrdersTab('orders');
          setActivePage('orders');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <SubmitAppModal
        isOpen={submitOpen}
        onClose={() => setSubmitOpen(false)}
        onAddApp={handleAddUserApp}
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-20 z-50 rounded-md bg-[#0E0E10] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
