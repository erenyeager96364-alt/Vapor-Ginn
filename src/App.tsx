/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  Check,
  Lock,
  Plus,
  SlidersHorizontal,
  LogOut,
  Megaphone,
  WifiOff,
} from 'lucide-react';
import {
  DEFAULT_ANNOUNCEMENTS,
  PRODUCTS as DEFAULT_PRODUCTS,
} from './data/products';
import { ACCENT_PRESETS, DEFAULT_STORE_CONFIG } from './data/storeConfig';
import {
  Announcement,
  CartItem,
  FinishId,
  Product,
  ProductCategory,
  ProductFinish,
  StoreConfig,
} from './types/store';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { OwnerAuthModal } from './components/OwnerAuthModal';
import { OwnerProductModal } from './components/OwnerProductModal';
import { OwnerCustomizeDrawer } from './components/OwnerCustomizeDrawer';
import { OwnerAnnouncementsModal } from './components/OwnerAnnouncementsModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { useOnlineStatus } from './hooks/useOnlineStatus';

const CATEGORIES: ProductCategory[] = [
  'All',
  'Laptops',
  'Phones',
  'Keyboards',
  'Mice',
  'Audio',
  'Displays',
  'Accessories',
];

const PRODUCTS_STORAGE_KEY = 'vg_store_products_v1';
const CONFIG_STORAGE_KEY = 'vg_store_config_v1';
const ANNOUNCEMENTS_STORAGE_KEY = 'vg_store_announcements_v1';
const OWNER_SESSION_KEY = 'vg_owner_mode_v1';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Product[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Ensure newly introduced Laptops & Phones defaults appear if missing
          const hasLaptopsOrPhones = parsed.some(
            (p) => p.category === 'Laptops' || p.category === 'Phones'
          );
          if (!hasLaptopsOrPhones) {
            const newDevices = DEFAULT_PRODUCTS.filter(
              (p) => p.category === 'Laptops' || p.category === 'Phones'
            );
            return [...newDevices, ...parsed];
          }
          return parsed;
        }
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_PRODUCTS;
  });

  const [storeConfig, setStoreConfig] = useState<StoreConfig>(() => {
    try {
      const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_STORE_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_STORE_CONFIG;
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    try {
      const saved = localStorage.getItem(ANNOUNCEMENTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Announcement[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_ANNOUNCEMENTS;
  });

  const [isOwnerMode, setIsOwnerMode] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(OWNER_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isProductEditorOpen, setIsProductEditorOpen] = useState(false);
  const [isAnnouncementsOpen, setIsAnnouncementsOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const isOnline = useOnlineStatus();

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', storeConfig.themeMode === 'dark');
  }, [storeConfig.themeMode]);

  // Sync document title with brand name
  useEffect(() => {
    document.title = `${storeConfig.brandName} — Precision Tech & Gaming Hardware`;
  }, [storeConfig.brandName]);

  // Persist products, config, and announcements
  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage quota issues
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(storeConfig));
    } catch {
      // Ignore storage quota issues
    }
  }, [storeConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(ANNOUNCEMENTS_STORAGE_KEY, JSON.stringify(announcements));
    } catch {
      // Ignore storage quota issues
    }
  }, [announcements]);

  const accent = ACCENT_PRESETS[storeConfig.accentPreset];

  const activeAnnouncements = useMemo(
    () => announcements.filter((a) => a.active),
    [announcements]
  );

  const bannerAnnouncement = useMemo(
    () =>
      activeAnnouncements.find((a) => a.pinned) ?? activeAnnouncements[0] ?? null,
    [activeAnnouncements]
  );

  const flagshipProduct = useMemo(
    () =>
      products.find((p) => p.id === storeConfig.flagshipProductId) ??
      products[0] ??
      DEFAULT_PRODUCTS[0],
    [products, storeConfig.flagshipProductId]
  );

  const totalBagCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.shortDesc.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const showFeedback = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const handleAddToCart = (
    product: Product,
    finish: ProductFinish,
    quantity = 1
  ) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.finish.id === finish.id
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { product, finish, quantity }];
    });
    showFeedback(`Added ${product.name} to your bag`);
  };

  const handleUpdateQuantity = (
    productId: string,
    finishId: FinishId,
    delta: number
  ) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.finish.id === finishId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, finishId: FinishId) => {
    setCartItems((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.finish.id === finishId)
      )
    );
  };

  const handleUnlockOwnerMode = () => {
    setIsOwnerMode(true);
    try {
      sessionStorage.setItem(OWNER_SESSION_KEY, 'true');
    } catch {
      // Ignore
    }
    showFeedback('Owner mode unlocked');
  };

  const handleExitOwnerMode = () => {
    setIsOwnerMode(false);
    setIsCustomizeOpen(false);
    setIsProductEditorOpen(false);
    setIsAnnouncementsOpen(false);
    try {
      sessionStorage.removeItem(OWNER_SESSION_KEY);
    } catch {
      // Ignore
    }
    showFeedback('Returned to customer view');
  };

  const handleSaveProduct = (savedProduct: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === savedProduct.id);
      if (exists) {
        return prev.map((p) => (p.id === savedProduct.id ? savedProduct : p));
      }
      return [savedProduct, ...prev];
    });
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === savedProduct.id
          ? { ...item, product: savedProduct }
          : item
      )
    );
    showFeedback(
      editingProduct ? `Updated ${savedProduct.name}` : `Published ${savedProduct.name}`
    );
  };

  const handleDeleteProduct = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
    if (target) {
      showFeedback(`Removed ${target.name}`);
    }
  };

  const handleSaveAnnouncement = (saved: Announcement) => {
    setAnnouncements((prev) => {
      const exists = prev.some((a) => a.id === saved.id);
      const baseList = saved.pinned
        ? prev.map((a) => ({ ...a, pinned: false }))
        : prev;
      if (exists) {
        return baseList.map((a) => (a.id === saved.id ? saved : a));
      }
      return [saved, ...baseList];
    });
    setBannerDismissed(false);
    showFeedback('Announcement saved');
  };

  const handleDeleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    showFeedback('Announcement removed');
  };

  const handleTogglePinAnnouncement = (id: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => ({
        ...a,
        pinned: a.id === id ? !a.pinned : false,
      }))
    );
    setBannerDismissed(false);
  };

  const handleResetAll = () => {
    setProducts(DEFAULT_PRODUCTS);
    setStoreConfig(DEFAULT_STORE_CONFIG);
    setAnnouncements(DEFAULT_ANNOUNCEMENTS);
    setBannerDismissed(false);
    localStorage.removeItem(PRODUCTS_STORAGE_KEY);
    localStorage.removeItem(CONFIG_STORAGE_KEY);
    localStorage.removeItem(ANNOUNCEMENTS_STORAGE_KEY);
    showFeedback('Restored default catalog and storefront settings');
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  const handleFooterCategorySelect = (cat: ProductCategory) => {
    setSelectedCategory(cat);
    const catalogEl = document.getElementById('catalog');
    catalogEl?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white transition-colors">
      {/* Slim Dismissible Top Announcement Banner (<= 40px) */}
      {bannerAnnouncement && !bannerDismissed && (
        <div className="bg-[#0B0D11] dark:bg-[#14171F] text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-6 h-9 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2 min-w-0 truncate">
              <span className="text-[#2CF6DC] font-medium shrink-0">
                {bannerAnnouncement.label}
              </span>
              <span className="text-slate-500 shrink-0" aria-hidden="true">
                ·
              </span>
              <span className="truncate text-slate-200">
                {bannerAnnouncement.title} — {bannerAnnouncement.message}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <a
                href="#announcements"
                className="hidden sm:inline text-[#2CF6DC] hover:underline whitespace-nowrap"
              >
                All Updates
              </a>
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Dismiss announcement banner"
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <Header
        brandName={storeConfig.brandName}
        accentPreset={storeConfig.accentPreset}
        cartCount={totalBagCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Slim Owner Mode Action Bar */}
      {isOwnerMode && (
        <div className="bg-[#0B0D11] dark:bg-[#14171F] text-white border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-slate-300">
              Owner Mode — Manage products, company announcements, and storefront design
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setIsProductEditorOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B0D11] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Product</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAnnouncementsOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/10 hover:bg-white/20 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Announcements</span>
              </button>

              <button
                type="button"
                onClick={() => setIsCustomizeOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/10 hover:bg-white/20 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Customize App</span>
              </button>

              <button
                type="button"
                onClick={handleExitOwnerMode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Exit</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* Section 1: Storefront Hero */}
        <Hero
          config={storeConfig}
          flagshipProduct={flagshipProduct}
          onSelectProduct={setActiveProduct}
        />

        {/* Section 2: Filterable Hardware Catalog */}
        <section id="catalog" className="max-w-7xl mx-auto px-6 py-14 lg:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0D11] dark:text-white">
                Hardware Catalog
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Laptops, phones, peripherals, and displays built for clean desktop workflows.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Showing {filteredProducts.length} of {products.length} products
              </p>

              {!isOwnerMode ? (
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Owner Mode</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setIsProductEditorOpen(true);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>New Product</span>
                </button>
              )}
            </div>
          </div>

          {/* Search, Category Segmented Tabs & Sort Controls */}
          <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Category Tabs */}
            <div
              role="tablist"
              aria-label="Product categories"
              className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-[#14171F] rounded-lg overflow-x-auto"
            >
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} ${
                      isActive
                        ? 'bg-white dark:bg-slate-800 text-[#0B0D11] dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#0B0D11] dark:hover:text-white'
                    }`}
                  >
                    {category === 'All' ? 'All Products' : category}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search hardware..."
                  aria-label="Search hardware catalog"
                  className={`w-full pl-9 pr-8 py-2 text-sm bg-white dark:bg-[#14171F] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-800 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 ${accent.ringClass}`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B0D11] dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <label className="sr-only" htmlFor="catalog-sort">
                Sort products
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className={`px-3.5 py-2 text-sm bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 rounded-lg text-[#0B0D11] dark:text-white focus:outline-none focus:ring-2 ${accent.ringClass} cursor-pointer`}
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* 3-Column Product Grid */}
          {filteredProducts.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  accentPreset={storeConfig.accentPreset}
                  isOwnerMode={isOwnerMode}
                  onInspect={setActiveProduct}
                  onQuickAdd={(prod, finish) => handleAddToCart(prod, finish, 1)}
                  onEditProduct={(prod) => {
                    setEditingProduct(prod);
                    setIsProductEditorOpen(true);
                  }}
                  onDeleteProduct={handleDeleteProduct}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 py-16 px-6 text-center bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 rounded-xl">
              <p className="text-base font-semibold text-[#0B0D11] dark:text-white">
                No hardware matches your search
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Try clearing the search query or switching to All Products.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 px-4 py-2 text-xs font-medium text-white bg-[#0B0D11] dark:bg-white dark:text-[#0B0D11] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>

        {/* Section 3: Engineering & Company Announcements */}
        <section
          id="engineering"
          className="bg-white dark:bg-[#14171F] border-t border-b border-slate-200 dark:border-slate-800"
        >
          <div className="max-w-7xl mx-auto px-6 py-14 lg:py-16 space-y-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-5 bg-[#0B0D11] rounded-xl p-8 flex flex-col items-center justify-center text-center">
                <img
                  src="/assets/aistudio/VG_logo_2x_334e486e.png"
                  alt={`${storeConfig.brandName} brand mark`}
                  referrerPolicy="no-referrer"
                  className="w-56 h-56 object-contain"
                />
              </div>

              <div className="lg:col-span-7">
                <p
                  className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}
                >
                  Design Philosophy
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0D11] dark:text-white text-balance">
                  Built to eliminate friction between thought and input.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  Every {storeConfig.brandName} product undergoes acoustic chamber tuning, CNC tolerance inspection within 0.02mm, and open-standard firmware verification before leaving our bench.
                </p>

                <div className="mt-8 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                  <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                      01. Solid Billet & Magnesium Chassis
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-right max-w-md">
                      Zero hollow ABS creak—every frame is milled or die-cast for structural permanence.
                    </p>
                  </div>
                  <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                      02. Sub-Millisecond Input Pipeline
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-right max-w-md">
                      Native 4,000Hz wireless and 8,000Hz wired polling without bloated background suites.
                    </p>
                  </div>
                  <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                      03. Modular Serviceability
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-right max-w-md">
                      Standard hex fasteners, hot-swappable switches, and replaceable PTFE skates.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Company Announcements Feed */}
            <div
              id="announcements"
              className="pt-10 border-t border-slate-200 dark:border-slate-800"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <p
                    className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}
                  >
                    Company Updates
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#0B0D11] dark:text-white">
                    Announcements from {storeConfig.brandName}
                  </h3>
                </div>

                {isOwnerMode && (
                  <button
                    type="button"
                    onClick={() => setIsAnnouncementsOpen(true)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
                  >
                    <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Post Announcement</span>
                  </button>
                )}
              </div>

              {activeAnnouncements.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activeAnnouncements.map((ann) => (
                    <article
                      key={ann.id}
                      className="p-5 rounded-xl bg-[#FAFAFA] dark:bg-[#0B0D11] border border-slate-200 dark:border-slate-800"
                    >
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className={`font-medium ${accent.textClass} ${accent.darkTextClass}`}>
                          {ann.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{ann.date}</span>
                        {ann.pinned && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Pinned</span>
                          </>
                        )}
                      </div>
                      <h4 className="mt-2 text-base font-semibold text-[#0B0D11] dark:text-white">
                        {ann.title}
                      </h4>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {ann.message}
                      </p>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No active company announcements at this time.
                </p>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Section 4: Clean Footer */}
      <footer id="support" className="bg-[#FAFAFA] dark:bg-[#0B0D11]">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
              {storeConfig.brandName}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              2-Year Direct Hardware Replacement · {storeConfig.supportEmail}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-slate-400">
            {(
              [
                'Laptops',
                'Phones',
                'Keyboards',
                'Mice',
                'Audio',
                'Displays',
                'Accessories',
              ] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleFooterCategorySelect(cat)}
                className="hover:text-[#0B0D11] dark:hover:text-white transition-colors cursor-pointer"
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              © 2026 {storeConfig.brandName}
            </p>
            <PWAInstallButton />
            {!isOwnerMode ? (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Owner Mode</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsCustomizeOpen(true)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${accent.textClass} ${accent.darkTextClass} hover:underline cursor-pointer`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Customize App</span>
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Offline Mode Indicator */}
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-40 flex items-center gap-2 px-3.5 py-2 bg-amber-600 text-white text-xs font-medium rounded-lg shadow-lg"
        >
          <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Offline Mode — Cached store available</span>
        </div>
      )}

      {/* Subtle Non-Blocking Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 px-4 py-3 bg-[#0B0D11] dark:bg-white text-white dark:text-[#0B0D11] text-xs font-medium rounded-lg shadow-lg"
        >
          <Check
            className="w-4 h-4 text-[#2CF6DC] dark:text-[#0D9488] shrink-0"
            aria-hidden="true"
          />
          <span>{toastMessage}</span>
          {toastMessage.startsWith('Added ') && (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setIsCartOpen(true);
              }}
              className="ml-2 text-[#2CF6DC] dark:text-[#0D9488] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Bag
            </button>
          )}
        </div>
      )}

      {/* Product Detail Modal */}
      <ProductModal
        product={activeProduct}
        accentPreset={storeConfig.accentPreset}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />

      {/* Owner Password Modal */}
      <OwnerAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onUnlock={handleUnlockOwnerMode}
      />

      {/* Owner Add / Edit Product Modal */}
      <OwnerProductModal
        isOpen={isProductEditorOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setIsProductEditorOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
        onDelete={handleDeleteProduct}
      />

      {/* Owner Announcements Manager */}
      <OwnerAnnouncementsModal
        isOpen={isAnnouncementsOpen}
        announcements={announcements}
        onClose={() => setIsAnnouncementsOpen(false)}
        onSaveAnnouncement={handleSaveAnnouncement}
        onDeleteAnnouncement={handleDeleteAnnouncement}
        onTogglePin={handleTogglePinAnnouncement}
      />

      {/* Owner Customize App Drawer */}
      <OwnerCustomizeDrawer
        isOpen={isCustomizeOpen}
        config={storeConfig}
        products={products}
        onClose={() => setIsCustomizeOpen(false)}
        onUpdateConfig={setStoreConfig}
        onResetAll={handleResetAll}
      />
    </div>
  );
}
