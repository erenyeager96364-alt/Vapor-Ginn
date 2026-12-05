import React, { useEffect, useMemo, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  ChevronDown,
  Cpu,
  Headset,
  Lock,
  LogOut,
  Megaphone,
  MessageSquareText,
  Monitor,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  User as UserIcon,
  Volume2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ACCENT_PRESETS } from '../data/storeConfig';
import {
  AccentPresetId,
  Announcement,
  Product,
  ProductCategory,
  ProductFinish,
  StoreConfig,
} from '../types/store';
import { ProductCard } from './ProductCard';
import { ProductIllustration } from './ProductIllustration';
import { PWAInstallButton } from './PWAInstallButton';

const DESKTOP_MODE_STORAGE_KEY = 'vg_website_desktop_mode_v1';

export type WebsiteSortOption = 'featured' | 'price-asc' | 'price-desc';

interface BrandWebsiteProps {
  config: StoreConfig;
  products: Product[];
  filteredProducts: Product[];
  availableCategories: ProductCategory[];
  activeFilterCategory: ProductCategory;
  searchQuery: string;
  sortBy: WebsiteSortOption;
  bannerAnnouncement: Announcement | null;
  bannerDismissed: boolean;
  activeAnnouncements: Announcement[];
  cartCount: number;
  currentUser: FirebaseUser | null;
  isOwnerMode: boolean;
  unreadSupportCount: number;
  onDismissBanner: () => void;
  onSelectCategory: (cat: ProductCategory) => void;
  onSearchChange: (q: string) => void;
  onSortChange: (sort: WebsiteSortOption) => void;
  onResetFilters: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, finish: ProductFinish) => void;
  onOpenCart: () => void;
  onOpenAccountOrSignIn: () => void;
  onOpenSupport: () => void;
  onOpenOwnerAuth: () => void;
  onOpenOwnerMessages: () => void;
  onOpenNewProduct: () => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onOpenAnnouncements: () => void;
  onOpenCustomize: () => void;
  onOpenReset: () => void;
  onExitOwnerMode: () => void;
  onBrandReelPlayingChange?: (playing: boolean) => void;
}

type SpecFilterCategory = 'all' | 'display' | 'cooling-power';

interface EngineeringPillar {
  id: string;
  number: string;
  title: string;
  summary: string;
  detail: string;
  devices: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ENGINEERING_PILLARS: EngineeringPillar[] = [
  {
    id: 'cooling',
    number: '01.',
    title: 'Active Fan & Vapor Chamber Cooling',
    summary: 'Built to prevent thermal throttling during long sessions.',
    detail:
      'VG-K90 combines an internal high-airflow cooling fan with a multi-layer vapor chamber around the Snapdragon 8 Elite Gen 5. VG-C90 deploys an enlarged passive vapor chamber, while VG-A90 uses layered graphite sheets to keep clock speeds stable.',
    devices: 'VG-K90 Fan + VC · VG-C90 VC · VG-A90 Graphite',
    icon: Cpu,
  },
  {
    id: 'power',
    number: '02.',
    title: 'Side Charging Port & Bypass Power',
    summary: 'Play plugged in horizontally without cable torque or battery heat.',
    detail:
      'Every Vapor Ginn smartphone includes a dedicated side USB-C port positioned clear of your grip. On VG-K90 and VG-C90, Bypass Charging routes wall power straight to the motherboard so the battery stays cool and avoids extra charge cycles.',
    devices: '7,000mAh / 120W VG-K90 · 6,000mAh / 80W VG-C90 · 5,000mAh VG-A90',
    icon: BatteryCharging,
  },
  {
    id: 'display-io',
    number: '03.',
    title: 'Dual-Mode High-Refresh Panels & Direct I/O',
    summary: 'Up to 240Hz AMOLED response with zero-latency wired audio.',
    detail:
      'Switch between 1080p at up to 240Hz for competitive frame pacing or 1440p at 144Hz for razor-sharp detail on VG-K90. All three models preserve dual stereo speakers and a true 3.5mm headphone jack, while VG-K90 adds capacitive shoulder triggers and magnetic controller support.',
    devices: '240Hz / 144Hz / 120Hz · 3.5mm Jack · Shoulder Triggers',
    icon: Monitor,
  },
];

interface ComparisonRow {
  feature: string;
  category: SpecFilterCategory;
  k90: string;
  c90: string;
  a90: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: 'Display & Refresh',
    category: 'display',
    k90: '6.3" AMOLED · 240Hz (1080p) / 144Hz (1440p)',
    c90: '6.7" AMOLED · 60 / 90 / 120 / 144Hz',
    a90: '6.7" LCD · 60 / 90 / 120Hz',
  },
  {
    feature: 'Processor',
    category: 'cooling-power',
    k90: 'Snapdragon 8 Elite Gen 5',
    c90: 'Snapdragon 8 Elite',
    a90: 'MediaTek Helio G99',
  },
  {
    feature: 'Thermal Architecture',
    category: 'cooling-power',
    k90: 'Built-in Active Fan + Vapor Chamber',
    c90: 'Dedicated Vapor Chamber',
    a90: 'Layered Graphite Cooling',
  },
  {
    feature: 'Battery & Charging',
    category: 'cooling-power',
    k90: '7,000mAh · 120W Wired / 50W Wireless',
    c90: '6,000mAh · 80W Wired',
    a90: '5,000mAh · 33W Wired',
  },
  {
    feature: 'Power Routing',
    category: 'cooling-power',
    k90: 'Side Charging Port + Bypass Charging',
    c90: 'Side Charging Port + Bypass Charging',
    a90: 'Side Charging Port',
  },
  {
    feature: 'Memory & Storage',
    category: 'all',
    k90: '12GB RAM · 512GB Storage',
    c90: '8GB RAM · 256GB Storage',
    a90: '4GB RAM · 128GB Storage',
  },
  {
    feature: 'Camera Array',
    category: 'all',
    k90: '50MP Main + 50MP UW · 32MP Front',
    c90: '50MP Main + 8MP UW · 16MP Front',
    a90: '50MP Main + 2MP Depth · 8MP Front',
  },
  {
    feature: 'Controls & Audio',
    category: 'display',
    k90: 'Shoulder Triggers · Magnetic Controller · Jack · Stereo · RGB',
    c90: '3.5mm Jack · Dual Stereo Speakers · RGB Lighting',
    a90: '3.5mm Jack · Dual Stereo Speakers',
  },
];

const FAQ_ITEMS = [
  {
    id: 'bypass-charging',
    question: 'How does Bypass Charging work during long sessions?',
    answer:
      'When enabled on VG-K90 and VG-C90, power from the side USB-C cable feeds the processor and display directly instead of pushing current through the battery cells. This lowers chassis temperatures and protects long-term battery capacity.',
  },
  {
    id: 'compact-k90',
    question: 'Why does VG-K90 use a 6.3-inch display instead of 6.7 inches?',
    answer:
      'VG-K90 is engineered as a compact flagship so thumbs reach every corner control effortlessly while still housing a 7,000mAh battery, built-in cooling fan, vapor chamber, capacitive shoulder triggers, and dual-mode 240Hz AMOLED panel.',
  },
  {
    id: 'warranty-shipping',
    question: 'What warranty and shipping coverage comes with every device?',
    answer:
      'All Vapor Ginn devices include a 2-year direct hardware replacement warranty, 24-hour dispatch on in-stock orders, a 30-day desk trial, and complimentary express shipping on orders over $150.',
  },
  {
    id: 'orders-support',
    question: 'How do I check out or contact Customer Support?',
    answer:
      'Add any device to your Shopping Bag right on this page to complete checkout, or sign in and click Customer Support to start a live chat with instant team notifications.',
  },
];

export const BrandWebsite: React.FC<BrandWebsiteProps> = ({
  config,
  products,
  filteredProducts,
  availableCategories,
  activeFilterCategory,
  searchQuery,
  sortBy,
  bannerAnnouncement,
  bannerDismissed,
  activeAnnouncements,
  cartCount,
  currentUser,
  isOwnerMode,
  unreadSupportCount,
  onDismissBanner,
  onSelectCategory,
  onSearchChange,
  onSortChange,
  onResetFilters,
  onSelectProduct,
  onQuickAdd,
  onOpenCart,
  onOpenAccountOrSignIn,
  onOpenSupport,
  onOpenOwnerAuth,
  onOpenOwnerMessages,
  onOpenNewProduct,
  onEditProduct,
  onDeleteProduct,
  onOpenAnnouncements,
  onOpenCustomize,
  onOpenReset,
  onExitOwnerMode,
  onBrandReelPlayingChange,
}) => {
  const [specFilter, setSpecFilter] = useState<SpecFilterCategory>('all');
  const [activePillarId, setActivePillarId] = useState<string>(ENGINEERING_PILLARS[0].id);
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);
  const [isPlayingBrandReel, setIsPlayingBrandReel] = useState(false);
  const [isDesktopMode, setIsDesktopMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DESKTOP_MODE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  const accent = ACCENT_PRESETS[config.accentPreset as AccentPresetId] ?? ACCENT_PRESETS.teal;

  useEffect(() => {
    try {
      localStorage.setItem(DESKTOP_MODE_STORAGE_KEY, String(isDesktopMode));
    } catch {
      // Ignore storage quota errors
    }
  }, [isDesktopMode]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => setViewportWidth(window.innerWidth);
    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  useEffect(() => {
    onBrandReelPlayingChange?.(isPlayingBrandReel);
  }, [isPlayingBrandReel, onBrandReelPlayingChange]);

  const isScaledMobileDesktop = isDesktopMode && viewportWidth < 1280;
  const desktopZoom = isScaledMobileDesktop
    ? Math.max(0.28, Number((viewportWidth / 1280).toFixed(4)))
    : 1;
  const containerClass = isDesktopMode ? 'max-w-[1440px]' : 'max-w-7xl';

  const flagship = useMemo(
    () => products.find((p) => p.id === config.flagshipProductId) ?? products[0] ?? null,
    [products, config.flagshipProductId]
  );

  const visibleComparisonRows = useMemo(() => {
    if (specFilter === 'all') return COMPARISON_ROWS;
    return COMPARISON_ROWS.filter(
      (row) => row.category === specFilter || row.category === 'all'
    );
  }, [specFilter]);

  const activePillar =
    ENGINEERING_PILLARS.find((p) => p.id === activePillarId) ?? ENGINEERING_PILLARS[0];

  const k90Product = products.find((p) => p.id === 'vg-k90') ?? products[0] ?? null;
  const c90Product = products.find((p) => p.id === 'vg-c90') ?? products[1] ?? null;
  const a90Product = products.find((p) => p.id === 'vg-a90') ?? products[2] ?? null;

  const handleFooterCategorySelect = (cat: ProductCategory) => {
    onSelectCategory(cat);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      style={isScaledMobileDesktop ? { zoom: desktopZoom } : undefined}
      className={`relative z-10 min-h-screen flex flex-col ${
        isScaledMobileDesktop ? 'w-[1280px] mx-auto' : 'w-full'
      }`}
    >
      {/* Slim Dismissible Top Announcement Banner */}
      {bannerAnnouncement && !bannerDismissed && (
        <div className="bg-[#070B12]/88 backdrop-blur-md text-white border-b border-white/10">
          <div className={`${containerClass} mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4 text-xs`}>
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
                href="#updates"
                className="hidden sm:inline text-[#2CF6DC] hover:underline whitespace-nowrap"
              >
                All Updates
              </a>
              <button
                type="button"
                onClick={onDismissBanner}
                aria-label="Dismiss announcement banner"
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified Website Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/88 dark:bg-[#060A10]/78 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
        <div className={`${containerClass} mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-8`}>
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className={`flex items-center gap-2 sm:gap-2.5 text-base sm:text-lg font-bold tracking-tight text-[#0B0D11] dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} rounded-md`}
          >
            <img
              src="/assets/aistudio/VG_logo_2x_334e486e.png"
              alt={`${config.brandName} logo`}
              referrerPolicy="no-referrer"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#0B0D11] object-cover object-[50%_28%] border border-white/10 shrink-0"
            />
            <span>{config.brandName}</span>
          </a>

          {/* Zone 2: Concise Navigation Links */}
          <nav
            aria-label="Website navigation"
            className={`${
              isDesktopMode ? 'flex' : 'hidden md:flex'
            } items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300`}
          >
            <a
              href="#shop"
              className="hover:text-[#0B0D11] dark:hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
            >
              Shop
            </a>
            <a
              href="#compare"
              className="hover:text-[#0B0D11] dark:hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
            >
              Compare
            </a>
            <a
              href="#engineering"
              className="hover:text-[#0B0D11] dark:hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
            >
              Engineering
            </a>
            <a
              href="#updates"
              className="hover:text-[#0B0D11] dark:hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
            >
              Updates
            </a>
          </nav>

          {/* Zone 3: Desktop Mode, Support/Messages, Account, & Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDesktopMode((prev) => !prev)}
              aria-pressed={isDesktopMode}
              title={isDesktopMode ? 'Switch to Responsive Mode' : 'Switch to Desktop Mode'}
              className={`inline-flex items-center gap-1.5 px-2 sm:px-3 h-9 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} ${
                isDesktopMode
                  ? 'bg-[#2CF6DC]/14 border-[#2CF6DC]/60 text-[#0D9488] dark:text-[#2CF6DC]'
                  : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/15 text-[#0B0D11] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/12'
              }`}
            >
              {isDesktopMode ? (
                <Monitor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span className={isDesktopMode ? 'inline' : 'hidden sm:inline'}>
                {isDesktopMode ? 'Desktop: On' : 'Desktop'}
              </span>
            </button>

            {isOwnerMode ? (
              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={onOpenOwnerMessages}
                aria-label="Customer Messages"
                title="Customer Messages"
                className={`relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-[#0B0D11] dark:text-white hover:bg-slate-100 dark:hover:bg-white/12 transition-colors text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
              >
                <MessageSquareText
                  className="w-4 h-4 text-[#0D9488] dark:text-[#2CF6DC]"
                  aria-hidden="true"
                />
                <span className={isDesktopMode ? 'inline' : 'hidden sm:inline'}>
                  Customer Messages
                </span>
                {unreadSupportCount > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-mono tabular-nums font-bold rounded bg-[#0D9488] text-white dark:bg-[#2CF6DC] dark:text-[#0B0D11]">
                    {unreadSupportCount}
                  </span>
                )}
              </motion.button>
            ) : (
              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={onOpenSupport}
                aria-label="Customer Support"
                title="Customer Support"
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-[#0B0D11] dark:text-white hover:bg-slate-100 dark:hover:bg-white/12 transition-colors text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
              >
                <Headset
                  className="w-4 h-4 text-[#0D9488] dark:text-[#2CF6DC]"
                  aria-hidden="true"
                />
                <span className={isDesktopMode ? 'inline' : 'hidden sm:inline'}>
                  Support
                </span>
              </motion.button>
            )}

            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={onOpenAccountOrSignIn}
              aria-label={currentUser ? 'Account details' : 'Sign in'}
              title={
                currentUser
                  ? `Account (${currentUser.displayName || currentUser.email || 'Signed in'})`
                  : 'Sign in or create account'
              }
              className={`inline-flex items-center justify-center gap-1.5 ${
                currentUser ? 'w-9' : 'px-2.5 sm:px-3'
              } h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-[#0B0D11] dark:text-white hover:bg-slate-100 dark:hover:bg-white/12 transition-colors text-xs font-medium shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
            >
              {currentUser?.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={currentUser.displayName || 'Account avatar'}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <>
                  <UserIcon className="w-4 h-4" aria-hidden="true" />
                  {!currentUser && (
                    <span className={isDesktopMode ? 'inline' : 'hidden sm:inline'}>
                      Sign In
                    </span>
                  )}
                </>
              )}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={onOpenCart}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 h-9 text-xs sm:text-sm font-semibold text-white bg-[#0B0D11] dark:bg-[#2CF6DC] dark:text-[#06090F] hover:bg-slate-800 dark:hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Bag</span>
              <span className="font-mono tabular-nums text-xs text-slate-300 dark:text-[#06090F]/75">
                ({cartCount})
              </span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Slim Owner Mode Action Bar */}
      {isOwnerMode && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#090E17]/84 backdrop-blur-md text-white border-b border-white/10"
        >
          <div className={`${containerClass} mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-3`}>
            <p className="text-xs font-medium text-slate-300">
              Owner Mode — Manage products, customer messages, announcements, and site design
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenNewProduct}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B0D11] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Product</span>
              </button>

              <button
                type="button"
                onClick={onOpenOwnerMessages}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/10 hover:bg-white/20 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquareText className="w-3.5 h-3.5 text-[#2CF6DC]" aria-hidden="true" />
                <span>Customer Messages</span>
                {unreadSupportCount > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-mono tabular-nums font-bold rounded bg-[#2CF6DC] text-[#0B0D11]">
                    {unreadSupportCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenAnnouncements}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/10 hover:bg-white/20 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Announcements</span>
              </button>

              <button
                type="button"
                onClick={onOpenCustomize}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/10 hover:bg-white/20 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Customize Site</span>
              </button>

              <button
                type="button"
                onClick={onOpenReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-300 bg-red-500/15 hover:bg-red-500/25 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={onExitOwnerMode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Exit</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}

      <main className="flex-1">
        {/* 1. Editorial Hero + Flagship Showcase */}
        <section
          id="top"
          className="bg-white/85 dark:bg-transparent border-b border-slate-200 dark:border-white/10 overflow-hidden"
        >
          <div className={`${containerClass} mx-auto px-6 ${isDesktopMode ? 'py-16 lg:py-20' : 'py-12 lg:py-18'}`}>
            <div className={`grid ${isDesktopMode ? 'grid-cols-12 gap-12' : 'grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12'} items-center`}>
              <div className={isDesktopMode ? 'col-span-6' : 'lg:col-span-6'}>
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass} mb-3`}
                >
                  {config.heroEyebrow} · Game On
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="text-[clamp(2.25rem,4.2vw,3.75rem)] font-bold tracking-tight text-[#0B0D11] dark:text-white leading-[1.08] text-balance max-w-xl"
                >
                  {config.heroHeadline}
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-5 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg"
                >
                  {config.heroSubtitle}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-8 flex flex-wrap items-center gap-4"
                >
                  <motion.a
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    href="#shop"
                    className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
                  >
                    <span>Shop All Hardware</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </motion.a>

                  {flagship && (
                    <motion.button
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      onClick={() => onSelectProduct(flagship)}
                      className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#0B0D11] dark:text-white bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/18 border border-transparent dark:border-white/15 rounded-lg backdrop-blur-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
                    >
                      <span>Configure {flagship.name}</span>
                    </motion.button>
                  )}
                </motion.div>

                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>Up to 240Hz AMOLED</span>
                  <span aria-hidden="true">·</span>
                  <span>Active Fan + Vapor Chamber</span>
                  <span aria-hidden="true">·</span>
                  <span>Bypass Power &amp; Side USB-C</span>
                </div>
              </div>

              {/* Dominant Flagship Visual Card */}
              <motion.div
                id="flagship"
                initial={{ opacity: 0, scale: 0.97, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className={`${isDesktopMode ? 'col-span-6' : 'lg:col-span-6'} relative bg-[#080C14]/88 dark:bg-[#080C14]/68 backdrop-blur-md border border-white/12 rounded-2xl p-6 sm:p-8 flex flex-col justify-between text-white overflow-hidden shadow-[0_0_55px_-16px_rgba(44,246,220,0.22)]`}
              >
                <motion.div
                  aria-hidden="true"
                  animate={{ opacity: [0.14, 0.24, 0.14], scale: [0.96, 1.04, 0.96] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute -top-16 -right-16 w-72 h-72 rounded-full bg-[#2CF6DC] blur-3xl opacity-15"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 -left-16 w-64 h-64 rounded-full bg-fuchsia-500/20 blur-3xl opacity-45"
                />

                {flagship ? (
                  <>
                    <div className="relative z-10 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-widest text-slate-400">
                          Flagship Release · {flagship.tag || flagship.category}
                        </p>
                        <h2 className="mt-1 text-2xl font-bold text-white">
                          {flagship.name}
                        </h2>
                      </div>
                      <img
                        src="/assets/aistudio/VG_logo_2x_334e486e.png"
                        alt={`${config.brandName} brand emblem`}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-lg object-cover shrink-0"
                      />
                    </div>

                    <motion.div
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
                      className="relative z-10 my-5 h-72 sm:h-84 flex items-center justify-center"
                    >
                      {flagship.customImageUrl ? (
                        <img
                          src={flagship.customImageUrl}
                          alt={flagship.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full max-w-md object-contain rounded-xl"
                        />
                      ) : (
                        <ProductIllustration
                          illustrationKey={flagship.illustrationKey}
                          finish="obsidian"
                          className="w-full h-full max-w-md"
                        />
                      )}
                    </motion.div>

                    <div className="relative z-10 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-6 text-xs text-slate-300">
                        {flagship.specs.slice(0, 2).map((spec) => (
                          <div key={spec.label}>
                            <span className="block text-slate-500">{spec.label}</span>
                            <span className="font-mono tabular-nums text-white">
                              {spec.value}
                            </span>
                          </div>
                        ))}
                        <div>
                          <span className="block text-slate-500">Price</span>
                          <span className="font-mono tabular-nums text-[#2CF6DC] font-semibold">
                            ${flagship.price.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={() => onSelectProduct(flagship)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#06090F] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Configure &amp; Buy</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </motion.button>
                    </div>
                  </>
                ) : (
                  <div className="relative z-10 my-auto py-12 flex flex-col items-center text-center gap-4">
                    <img
                      src="/assets/aistudio/VG_logo_2x_334e486e.png"
                      alt={`${config.brandName} brand emblem`}
                      referrerPolicy="no-referrer"
                      className="w-24 h-24 rounded-xl object-contain"
                    />
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        {config.brandName} Catalog Empty
                      </h2>
                      <p className="mt-1 text-xs text-slate-400 max-w-xs">
                        Add products in Owner Mode or reset to restore the flagship showcase.
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>

            {config.showGuaranteeStrip && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className={`mt-12 pt-8 border-t border-slate-200 dark:border-white/10 grid ${
                  isDesktopMode ? 'grid-cols-4' : 'grid-cols-2 lg:grid-cols-4'
                } gap-6`}
              >
                <div>
                  <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                    2-Year Warranty
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Direct hardware replacement coverage on every device.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                    Free Express Shipping
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Complimentary priority delivery on orders over $150.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                    24-Hour Dispatch
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    In-stock gear ships next business day.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                    Direct Support
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Live team chat and support at {config.supportEmail}.
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* 2. Integrated Storefront Catalog & Device Lineup */}
        <section id="shop" className={`${containerClass} mx-auto px-6 py-14 lg:py-18`}>
          <div className={`flex ${isDesktopMode ? 'flex-row items-end' : 'flex-col md:flex-row md:items-end'} justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10`}>
            <div>
              <p className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}>
                Direct Hardware Store
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0D11] dark:text-white">
                Device Lineup
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Inspect full hardware specs, pick your finish, and add directly to your bag.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Showing {filteredProducts.length} of {products.length} products
              </p>

              {!isOwnerMode && currentUser && (
                <button
                  type="button"
                  onClick={onOpenAccountOrSignIn}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-xs bg-white dark:bg-[#0A0F18]/75 dark:backdrop-blur-md border border-slate-200 dark:border-white/15 hover:border-slate-300 dark:hover:border-[#2CF6DC]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserIcon
                    className="w-3.5 h-3.5 text-slate-500 dark:text-[#2CF6DC]"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[#0B0D11] dark:text-white max-w-[140px] truncate">
                    {currentUser.displayName || currentUser.email}
                  </span>
                </button>
              )}

              {!isOwnerMode ? (
                <button
                  type="button"
                  onClick={onOpenOwnerAuth}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0A0F18]/75 dark:backdrop-blur-md border border-slate-200 dark:border-white/15 hover:border-slate-300 dark:hover:border-[#2CF6DC]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Owner Mode</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenNewProduct}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>New Product</span>
                </button>
              )}
            </div>
          </div>

          {/* Search, Category Filter Tabs & Sort */}
          <div className={`mt-6 flex ${isDesktopMode ? 'flex-row items-center' : 'flex-col lg:flex-row lg:items-center'} justify-between gap-4`}>
            <div
              role="tablist"
              aria-label="Product categories"
              className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-[#0A0F18]/75 dark:backdrop-blur-md border border-transparent dark:border-white/12 rounded-lg overflow-x-auto"
            >
              {availableCategories.map((category) => {
                const isActive = activeFilterCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectCategory(category)}
                    className={`relative px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} ${
                      isActive
                        ? 'text-[#0B0D11] dark:text-[#2CF6DC]'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="website-catalog-active-tab"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 bg-white dark:bg-white/12 dark:border dark:border-[#2CF6DC]/35 rounded-md shadow-xs"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">
                      {category === 'All' ? 'All Devices' : category}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className={`flex ${isDesktopMode ? 'flex-row items-center' : 'flex-col sm:flex-row items-stretch sm:items-center'} gap-3`}>
              <div className="relative flex-1 sm:w-64">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search hardware..."
                  aria-label="Search hardware catalog"
                  className={`w-full pl-9 pr-8 py-2 text-sm bg-white dark:bg-[#0A0F18]/75 dark:backdrop-blur-md text-[#0B0D11] dark:text-white border border-slate-200 dark:border-white/15 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 ${accent.ringClass}`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B0D11] dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <label className="sr-only" htmlFor="website-catalog-sort">
                Sort products
              </label>
              <select
                id="website-catalog-sort"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as WebsiteSortOption)}
                className={`px-3.5 py-2 text-sm bg-white dark:bg-[#0A0F18]/75 dark:backdrop-blur-md border border-slate-200 dark:border-white/15 rounded-lg text-[#0B0D11] dark:text-white focus:outline-none focus:ring-2 ${accent.ringClass} cursor-pointer`}
              >
                <option value="featured" className="bg-[#0B0D11] text-white">
                  Sort: Featured
                </option>
                <option value="price-asc" className="bg-[#0B0D11] text-white">
                  Price: Low to High
                </option>
                <option value="price-desc" className="bg-[#0B0D11] text-white">
                  Price: High to Low
                </option>
              </select>
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <motion.div
              layout
              className={`mt-8 grid ${
                isDesktopMode ? 'grid-cols-3' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
              } gap-7`}
            >
              <AnimatePresence>
                {filteredProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    accentPreset={config.accentPreset}
                    isOwnerMode={isOwnerMode}
                    onInspect={onSelectProduct}
                    onQuickAdd={onQuickAdd}
                    onEditProduct={onEditProduct}
                    onDeleteProduct={onDeleteProduct}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="mt-10 py-16 px-6 text-center bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 rounded-xl">
              <p className="text-base font-semibold text-[#0B0D11] dark:text-white">
                {activeFilterCategory !== 'All' && !searchQuery.trim()
                  ? `No ${activeFilterCategory} currently listed`
                  : 'No hardware matches your search'}
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {activeFilterCategory !== 'All' && !searchQuery.trim()
                  ? `Browse all available ${config.brandName} devices or check back as new gear is added.`
                  : 'Try clearing the search query or switching to All Devices.'}
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-5 px-4 py-2 text-xs font-medium text-white bg-[#0B0D11] dark:bg-white dark:text-[#0B0D11] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Show All Devices
              </button>
            </div>
          )}
        </section>

        {/* 3. Side-by-Side Comparison Matrix */}
        <section
          id="compare"
          className="bg-white/90 dark:bg-[#070B12]/72 backdrop-blur-md border-t border-b border-slate-200 dark:border-white/10"
        >
          <div className={`${containerClass} mx-auto px-6 py-14 lg:py-18`}>
            <div className={`flex ${isDesktopMode ? 'flex-row items-end' : 'flex-col md:flex-row md:items-end'} justify-between gap-4 mb-8`}>
              <div>
                <p className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}>
                  Hardware Matrix
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0D11] dark:text-white">
                  Compare VG-K90, VG-C90, and VG-A90
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Filter hardware specifications"
                className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B101A] border border-slate-200 dark:border-white/12 rounded-lg self-start"
              >
                {(
                  [
                    { id: 'all', label: 'All Specs' },
                    { id: 'cooling-power', label: 'Cooling & Power' },
                    { id: 'display', label: 'Display & I/O' },
                  ] as const
                ).map((tab) => {
                  const active = specFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSpecFilter(tab.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-white/12 text-[#0B0D11] dark:text-[#2CF6DC] shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-white/12 rounded-2xl bg-white dark:bg-[#080C14]/80">
              <table className="w-full min-w-[700px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-4 px-5 font-medium w-48">Specification</th>
                    {[k90Product, c90Product, a90Product].map((item, idx) => {
                      const fallbackName = idx === 0 ? 'VG-K90' : idx === 1 ? 'VG-C90' : 'VG-A90';
                      const fallbackPrice = idx === 0 ? 899 : idx === 1 ? 649 : 299;
                      return (
                        <th key={fallbackName} className="py-4 px-5 font-semibold text-[#0B0D11] dark:text-white">
                          {item ? (
                            <button
                              type="button"
                              onClick={() => onSelectProduct(item)}
                              className="inline-flex items-baseline gap-1.5 hover:text-[#0D9488] dark:hover:text-[#2CF6DC] transition-colors cursor-pointer"
                            >
                              <span>{item.name}</span>
                              <span className="font-mono tabular-nums text-[#0D9488] dark:text-[#2CF6DC]">
                                ${item.price}
                              </span>
                            </button>
                          ) : (
                            <>
                              {fallbackName}{' '}
                              <span className="font-mono tabular-nums text-[#0D9488] dark:text-[#2CF6DC] ml-1">
                                ${fallbackPrice}
                              </span>
                            </>
                          )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/10 text-xs sm:text-sm">
                  {visibleComparisonRows.map((row) => (
                    <tr key={row.feature} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="py-4 px-5 font-medium text-slate-600 dark:text-slate-300">
                        {row.feature}
                      </td>
                      <td className="py-4 px-5 font-mono tabular-nums text-[#0B0D11] dark:text-white">
                        {row.k90}
                      </td>
                      <td className="py-4 px-5 font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {row.c90}
                      </td>
                      <td className="py-4 px-5 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {row.a90}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 4. Engineering Architecture & Brand Reveal */}
        <section id="engineering" className={`${containerClass} mx-auto px-6 py-16 lg:py-20`}>
          <div className={`grid ${isDesktopMode ? 'grid-cols-12 gap-12' : 'grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12'} items-stretch`}>
            <div className={`${isDesktopMode ? 'col-span-5' : 'lg:col-span-5'} flex flex-col justify-between bg-[#080C14]/92 dark:bg-[#080C14]/80 backdrop-blur-md border border-white/12 rounded-2xl p-6 sm:p-8 text-white overflow-hidden`}>
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-[#2CF6DC]">
                  Vapor Ginn Identity
                </p>
                <h2 className="mt-1.5 text-xl font-bold text-white">
                  Engineered from circuit layout to grip
                </h2>
              </div>

              <div className="relative my-6 aspect-[9/12] max-h-[360px] w-full rounded-xl bg-[#05080F] border border-white/10 overflow-hidden flex items-center justify-center">
                {isPlayingBrandReel ? (
                  <video
                    src="/assets/aistudio/VG_logo_to_background_crisp_2b6ae8b9.mp4"
                    autoPlay
                    muted
                    playsInline
                    controls={false}
                    onEnded={() => setIsPlayingBrandReel(false)}
                    onError={() => setIsPlayingBrandReel(false)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <img
                      src="/assets/aistudio/VG_logo_2x_334e486e.png"
                      alt={`${config.brandName} emblem`}
                      referrerPolicy="no-referrer"
                      className="w-52 h-52 object-contain mix-blend-screen"
                    />
                    <button
                      type="button"
                      onClick={() => setIsPlayingBrandReel(true)}
                      className="absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-black/65 hover:bg-black/85 border border-white/20 rounded-lg backdrop-blur-xs transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 text-[#2CF6DC]" aria-hidden="true" />
                      <span>Play Brand Reveal</span>
                    </button>
                  </>
                )}
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <Volume2 className="w-3.5 h-3.5 text-[#2CF6DC]" aria-hidden="true" />
                  Dual stereo speakers + 3.5mm jack
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2CF6DC]" aria-hidden="true" />
                  2-Year Coverage
                </span>
              </div>
            </div>

            <div className={`${isDesktopMode ? 'col-span-7' : 'lg:col-span-7'} flex flex-col justify-center`}>
              <p className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}>
                Hardware Architecture
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0D11] dark:text-white text-balance">
                Built for sustained frame rates without thermal throttling
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Every {config.brandName} device pairs purpose-built cooling architecture with ergonomic side ports, direct audio, and high-refresh panels tuned for marathon sessions.
              </p>

              <div className="mt-8 divide-y divide-slate-200 dark:divide-white/10 border-t border-b border-slate-200 dark:border-white/10">
                {ENGINEERING_PILLARS.map((pillar) => {
                  const isSelected = activePillar.id === pillar.id;
                  const Icon = pillar.icon;
                  return (
                    <div key={pillar.id} className="py-4">
                      <button
                        type="button"
                        onClick={() => setActivePillarId(pillar.id)}
                        aria-expanded={isSelected}
                        className="w-full text-left flex items-start justify-between gap-4 cursor-pointer group"
                      >
                        <div className="flex items-start gap-3">
                          <Icon
                            className={`w-4 h-4 mt-1 shrink-0 transition-colors ${
                              isSelected
                                ? 'text-[#0D9488] dark:text-[#2CF6DC]'
                                : 'text-slate-400 group-hover:text-[#0B0D11] dark:group-hover:text-white'
                            }`}
                          />
                          <div>
                            <h3
                              className={`text-sm sm:text-base font-semibold transition-colors ${
                                isSelected
                                  ? 'text-[#0D9488] dark:text-[#2CF6DC]'
                                  : 'text-[#0B0D11] dark:text-white'
                              }`}
                            >
                              {pillar.number} {pillar.title}
                            </h3>
                            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                              {pillar.summary}
                            </p>
                          </div>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 mt-1 transition-transform ${
                            isSelected ? 'rotate-180 text-[#0D9488] dark:text-[#2CF6DC]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isSelected && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                          >
                            <div className="pl-7 pt-3 pr-2 space-y-2">
                              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                                {pillar.detail}
                              </p>
                              <p className="text-xs font-mono tabular-nums text-[#0D9488] dark:text-[#2CF6DC]">
                                {pillar.devices}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Updates, Hardware FAQ & Direct Support CTA */}
        <section
          id="updates"
          className="bg-white/90 dark:bg-[#070B12]/72 backdrop-blur-md border-t border-slate-200 dark:border-white/10"
        >
          <div className={`${containerClass} mx-auto px-6 py-16 lg:py-20 space-y-16`}>
            {/* Company Updates */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}>
                    Company Updates
                  </p>
                  <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0D11] dark:text-white">
                    Announcements from {config.brandName}
                  </h2>
                </div>

                {isOwnerMode && (
                  <button
                    type="button"
                    onClick={onOpenAnnouncements}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
                  >
                    <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Post Announcement</span>
                  </button>
                )}
              </div>

              {activeAnnouncements.length > 0 ? (
                <div className={`mt-6 grid ${isDesktopMode ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2'} gap-6`}>
                  {activeAnnouncements.map((ann) => (
                    <article
                      key={ann.id}
                      className="p-6 rounded-2xl bg-[#FAFAFA] dark:bg-[#0A0F18]/80 border border-slate-200 dark:border-white/10"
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
                      <h3 className="mt-2 text-base font-semibold text-[#0B0D11] dark:text-white">
                        {ann.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {ann.message}
                      </p>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                  No active company announcements at this time.
                </p>
              )}
            </div>

            {/* Hardware FAQ */}
            <div className={`pt-12 border-t border-slate-200 dark:border-white/10 grid ${isDesktopMode ? 'grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'} gap-10`}>
              <div className={isDesktopMode ? 'col-span-4' : 'lg:col-span-4'}>
                <p className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}>
                  Hardware FAQ
                </p>
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0B0D11] dark:text-white">
                  Answers before you order
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Direct specifications, warranty coverage, and live assistance details.
                </p>
              </div>

              <div className={`${isDesktopMode ? 'col-span-8' : 'lg:col-span-8'} divide-y divide-slate-200 dark:divide-white/10 border-t border-b border-slate-200 dark:border-white/10`}>
                {FAQ_ITEMS.map((item) => {
                  const isOpen = openFaqId === item.id;
                  return (
                    <div key={item.id} className="py-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                        aria-expanded={isOpen}
                        className="w-full text-left flex items-center justify-between gap-4 cursor-pointer"
                      >
                        <span className="text-sm sm:text-base font-medium text-[#0B0D11] dark:text-white">
                          {item.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180 text-[#0D9488] dark:text-[#2CF6DC]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <p className="pt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                              {item.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Direct Customer Support / Checkout Callout */}
            <div className={`p-8 sm:p-10 rounded-2xl bg-[#080C14]/92 border border-white/12 text-white flex ${isDesktopMode ? 'flex-row items-center' : 'flex-col md:flex-row md:items-center'} justify-between gap-6`}>
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-[#2CF6DC]">
                  Customer Support &amp; Orders
                </p>
                <h2 className="mt-1.5 text-2xl font-bold text-white">
                  Need help choosing or checking out?
                </h2>
                <p className="mt-1.5 text-sm text-slate-300 max-w-xl">
                  Start a live Customer Support chat directly on the website or review your Shopping Bag anytime.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={isOwnerMode ? onOpenOwnerMessages : onOpenSupport}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#06090F] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Headset className="w-4 h-4" aria-hidden="true" />
                  <span>{isOwnerMode ? 'Open Customer Messages' : 'Customer Support'}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenCart}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-white/10 hover:bg-white/16 border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>Bag ({cartCount})</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer
        id="support"
        className="bg-[#FAFAFA]/92 dark:bg-[#06090F]/82 backdrop-blur-md border-t border-slate-200 dark:border-white/10"
      >
        <div className={`${containerClass} mx-auto px-6 py-10 flex ${isDesktopMode ? 'flex-row items-center' : 'flex-col md:flex-row items-start md:items-center'} justify-between gap-6`}>
          <div>
            <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
              {config.brandName}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              2-Year Direct Hardware Replacement · {config.supportEmail}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-slate-400">
            {availableCategories
              .filter((cat) => cat !== 'All')
              .map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleFooterCategorySelect(cat)}
                  className="hover:text-[#0B0D11] dark:hover:text-white transition-colors cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            <a href="#compare" className="hover:text-[#0B0D11] dark:hover:text-white transition-colors">
              Compare
            </a>
            <a href="#engineering" className="hover:text-[#0B0D11] dark:hover:text-white transition-colors">
              Engineering
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              © 2026 {config.brandName}
            </p>
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setIsDesktopMode((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-[#2CF6DC] transition-colors cursor-pointer"
            >
              {isDesktopMode ? (
                <Monitor className="w-3.5 h-3.5 text-[#0D9488] dark:text-[#2CF6DC]" aria-hidden="true" />
              ) : (
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{isDesktopMode ? 'Exit Desktop Mode' : 'Desktop Mode'}</span>
            </button>
            {!isOwnerMode && (
              <button
                type="button"
                onClick={onOpenSupport}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white transition-colors cursor-pointer"
              >
                <Headset className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Customer Support</span>
              </button>
            )}
            {!isOwnerMode ? (
              <button
                type="button"
                onClick={onOpenOwnerAuth}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Owner Mode</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenCustomize}
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${accent.textClass} ${accent.darkTextClass} hover:underline cursor-pointer`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Customize Site</span>
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
