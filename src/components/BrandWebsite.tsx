import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Cpu,
  BatteryCharging,
  Monitor,
  Play,
  ShieldCheck,
  Smartphone,
  Volume2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Announcement, Product, StoreConfig } from '../types/store';
import { AmbientVideoLayer } from './AmbientVideoLayer';
import { ProductIllustration } from './ProductIllustration';

const DESKTOP_MODE_STORAGE_KEY = 'vg_website_desktop_mode_v1';

interface BrandWebsiteProps {
  config: StoreConfig;
  products: Product[];
  announcements: Announcement[];
  onOpenStoreApp: (preselectProduct?: Product) => void;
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
      'All Vapor Ginn devices include a 2-year direct hardware replacement warranty, 24-hour dispatch on in-stock orders, a 30-day trial period, and complimentary express shipping on orders over $150 via the Vapor Ginn Store App.',
  },
  {
    id: 'store-app-orders',
    question: 'How do I purchase a device or contact support?',
    answer:
      'Select "Open Store App" anywhere on this site to sign in to the Vapor Ginn Store App, configure your finish, check out securely, track orders, or chat directly with Customer Support.',
  },
];

export const BrandWebsite: React.FC<BrandWebsiteProps> = ({
  config,
  products,
  announcements,
  onOpenStoreApp,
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

  useEffect(() => {
    try {
      localStorage.setItem(DESKTOP_MODE_STORAGE_KEY, String(isDesktopMode));
    } catch {
      // Ignore storage quota errors
    }
  }, [isDesktopMode]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const isScaledMobileDesktop = isDesktopMode && viewportWidth < 1280;
  const desktopZoom = isScaledMobileDesktop
    ? Math.max(0.28, Number((viewportWidth / 1280).toFixed(4)))
    : 1;
  const containerClass = isDesktopMode ? 'max-w-[1440px]' : 'max-w-7xl';

  const flagship = useMemo(
    () => products.find((p) => p.id === config.flagshipProductId) ?? products[0] ?? null,
    [products, config.flagshipProductId]
  );

  const phoneLineup = useMemo(() => {
    const order = ['vg-k90', 'vg-c90', 'vg-a90'];
    const sorted = [...products].sort((a, b) => {
      const ia = order.indexOf(a.id);
      const ib = order.indexOf(b.id);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return b.price - a.price;
    });
    return sorted;
  }, [products]);

  const activeAnnouncements = useMemo(
    () => announcements.filter((a) => a.active),
    [announcements]
  );

  const visibleComparisonRows = useMemo(() => {
    if (specFilter === 'all') return COMPARISON_ROWS;
    return COMPARISON_ROWS.filter(
      (row) => row.category === specFilter || row.category === 'all'
    );
  }, [specFilter]);

  const activePillar =
    ENGINEERING_PILLARS.find((p) => p.id === activePillarId) ?? ENGINEERING_PILLARS[0];

  const k90Product = products.find((p) => p.id === 'vg-k90') ?? phoneLineup[0];
  const c90Product = products.find((p) => p.id === 'vg-c90') ?? phoneLineup[1];
  const a90Product = products.find((p) => p.id === 'vg-a90') ?? phoneLineup[2];

  return (
    <div className="relative min-h-screen flex flex-col bg-[#06090F] text-white selection:bg-[#2CF6DC] selection:text-[#06090F] overflow-x-hidden">
      {/* Ambient Vapor Ginn Circuit Background */}
      <AmbientVideoLayer
        variant="loop-only"
        paused={isPlayingBrandReel}
        className="fixed inset-0 z-0"
        overlayClassName="bg-[linear-gradient(180deg,rgba(6,9,15,0.52)_0%,rgba(6,9,15,0.34)_48%,rgba(6,9,15,0.78)_100%)]"
      />

      <div
        style={isScaledMobileDesktop ? { zoom: desktopZoom } : undefined}
        className={`relative z-10 min-h-screen flex flex-col ${
          isScaledMobileDesktop ? 'w-[1280px] mx-auto' : 'w-full'
        }`}
      >
        {/* Top Bar Contract: Zone 1 Wordmark, Zone 2 4 concise links, Zone 3 utility + 1 primary CTA */}
        <header className="sticky top-0 z-40 bg-[#060A10]/78 backdrop-blur-md border-b border-white/10">
          <div className={`${containerClass} mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-8`}>
            <a
              href="#top"
              className="flex items-center gap-2 sm:gap-2.5 text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CF6DC] rounded-md"
            >
              <img
                src="/assets/aistudio/VG_logo_2x_334e486e.png"
                alt={`${config.brandName} logo`}
                referrerPolicy="no-referrer"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#0B0D11] object-cover object-[50%_28%] border border-white/10 shrink-0"
              />
              <span>{config.brandName}</span>
            </a>

            <nav
              aria-label="Website navigation"
              className={`${
                isDesktopMode ? 'flex' : 'hidden md:flex'
              } items-center gap-7 text-sm font-medium text-slate-300`}
            >
              <a
                href="#lineup"
                className="hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
              >
                Lineup
              </a>
              <a
                href="#compare"
                className="hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
              >
                Compare
              </a>
              <a
                href="#engineering"
                className="hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
              >
                Engineering
              </a>
              <a
                href="#updates"
                className="hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
              >
                Updates
              </a>
            </nav>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsDesktopMode((prev) => !prev)}
                aria-pressed={isDesktopMode}
                title={isDesktopMode ? 'Switch to Responsive Mode' : 'Switch to Desktop Mode'}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CF6DC] ${
                  isDesktopMode
                    ? 'bg-[#2CF6DC]/14 border-[#2CF6DC]/60 text-[#2CF6DC]'
                    : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {isDesktopMode ? (
                  <Monitor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {isDesktopMode ? (
                    'Desktop Mode: On'
                  ) : (
                    <>
                      Desktop<span className="hidden sm:inline"> Mode</span>
                    </>
                  )}
                </span>
              </button>

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => onOpenStoreApp()}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-[#06090F] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CF6DC]"
              >
                <span>Open Store App</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        </header>

        <main className="flex-1">
          {/* 1. Editorial Hero */}
          <section
            id="top"
            className="border-b border-white/10 overflow-hidden"
          >
            <div className={`${containerClass} mx-auto px-6 ${isDesktopMode ? 'py-16 lg:py-22' : 'py-14 lg:py-20'}`}>
              <div className={`grid ${isDesktopMode ? 'grid-cols-12 gap-14' : 'grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12'} items-center`}>
                <div className={isDesktopMode ? 'col-span-6' : 'lg:col-span-6'}>
                  <motion.p
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="text-xs font-medium uppercase tracking-widest text-[#2CF6DC] mb-4"
                  >
                    {config.heroEyebrow} · Game On
                  </motion.p>

                  <motion.h1
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                    className="text-[clamp(2.25rem,4.3vw,3.75rem)] font-bold tracking-tight text-white leading-[1.08] text-balance"
                  >
                    Precision mobile gaming hardware built for zero throttling.
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl"
                  >
                    Meet the VG-K90 Cyber Edition, VG-C90, and VG-A90. Every smartphone combines high-refresh displays, dedicated side charging ports, stereo audio, and thermal architecture tuned for sustained frame rates.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-8 flex flex-wrap items-center gap-4"
                  >
                    <motion.button
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      onClick={() => onOpenStoreApp(flagship ?? undefined)}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#06090F] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CF6DC]"
                    >
                      <span>Open Store App</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </motion.button>

                    <a
                      href="#compare"
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-white/10 hover:bg-white/16 border border-white/15 rounded-lg backdrop-blur-xs transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Compare Models</span>
                    </a>
                  </motion.div>

                  <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                    <span>Up to 240Hz AMOLED</span>
                    <span aria-hidden="true">·</span>
                    <span>Active Fan + Vapor Chamber</span>
                    <span aria-hidden="true">·</span>
                    <span>Bypass Power &amp; Side USB-C</span>
                  </div>
                </div>

                {/* Dominant Flagship Focal Visual */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.97, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className={`${isDesktopMode ? 'col-span-6' : 'lg:col-span-6'} relative bg-[#080C14]/72 backdrop-blur-md border border-white/12 rounded-2xl p-6 sm:p-8 overflow-hidden shadow-[0_0_55px_-16px_rgba(44,246,220,0.22)]`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#2CF6DC]/15 blur-3xl"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-fuchsia-500/15 blur-3xl"
                  />

                  {flagship && (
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
                        <span className="font-mono tabular-nums text-lg font-semibold text-[#2CF6DC]">
                          ${flagship.price.toLocaleString()}
                        </span>
                      </div>

                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="relative z-10 my-5 h-72 sm:h-88 flex items-center justify-center"
                      >
                        {flagship.customImageUrl ? (
                          <img
                            src={flagship.customImageUrl}
                            alt={`${flagship.name} product poster`}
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
                        <div className="flex flex-wrap items-center gap-6 text-xs">
                          <div>
                            <span className="block text-slate-400">Display</span>
                            <span className="font-mono tabular-nums text-white">
                              6.3&quot; 240Hz AMOLED
                            </span>
                          </div>
                          <div>
                            <span className="block text-slate-400">Cooling</span>
                            <span className="font-mono tabular-nums text-white">
                              Built-in Fan + VC
                            </span>
                          </div>
                          <div>
                            <span className="block text-slate-400">Battery</span>
                            <span className="font-mono tabular-nums text-white">
                              7,000mAh · 120W
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenStoreApp(flagship)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2CF6DC] hover:text-[#57f8e3] transition-colors cursor-pointer"
                        >
                          <span>Configure in Store</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              </div>

              {/* 4-Column Hardware & Warranty Strip */}
              <div className={`mt-14 pt-8 border-t border-white/10 grid ${isDesktopMode ? 'grid-cols-4' : 'grid-cols-2 lg:grid-cols-4'} gap-6`}>
                <div>
                  <p className="text-sm font-semibold text-white">2-Year Warranty</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Direct hardware replacement coverage on every device.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Express Shipping</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Complimentary priority delivery on orders over $150.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">24-Hour Dispatch</p>
                  <p className="mt-1 text-xs text-slate-400">
                    In-stock Vapor Ginn phones ship next business day.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Direct Support</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Live assistance inside the Store App or at {config.supportEmail}.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Lineup Showcase */}
          <section id="lineup" className={`${containerClass} mx-auto px-6 py-16 lg:py-20`}>
            <div className={`flex ${isDesktopMode ? 'flex-row items-end' : 'flex-col md:flex-row md:items-end'} justify-between gap-4 pb-6 border-b border-white/10`}>
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-[#2CF6DC]">
                  2026 Smartphone Lineup
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Three tiers built around thermal discipline
                </h2>
              </div>
              <p className="text-sm text-slate-300 max-w-md">
                Select any model to configure storage, finish, and checkout inside the Vapor Ginn Store App.
              </p>
            </div>

            <div className={`mt-10 grid ${isDesktopMode ? 'grid-cols-3' : 'grid-cols-1 lg:grid-cols-3'} gap-7`}>
              {phoneLineup.map((product, idx) => (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="flex flex-col bg-[#080C14]/76 backdrop-blur-md border border-white/12 rounded-2xl overflow-hidden hover:border-[#2CF6DC]/45 transition-colors"
                >
                  <div className="relative h-64 bg-[#06090F]/80 border-b border-white/10 flex items-center justify-center p-5 overflow-hidden">
                    {product.customImageUrl ? (
                      <img
                        src={product.customImageUrl}
                        alt={`${product.name} poster`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <ProductIllustration
                        illustrationKey={product.illustrationKey}
                        finish="obsidian"
                        className="w-full h-full"
                      />
                    )}
                  </div>

                  <div className="flex-1 p-6 flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                        <span>
                          {product.category}
                          {product.tag ? ` · ${product.tag}` : ''}
                        </span>
                        <span className="font-mono tabular-nums text-base font-semibold text-[#2CF6DC]">
                          ${product.price.toLocaleString()}
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-xl font-bold text-white">
                        {product.name}
                      </h3>

                      <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                        {product.shortDesc}
                      </p>

                      <dl className="mt-5 pt-4 border-t border-white/10 space-y-2.5 text-xs">
                        {product.specs.slice(0, 4).map((spec) => (
                          <div
                            key={`${product.id}-${spec.label}`}
                            className="flex items-baseline justify-between gap-4"
                          >
                            <dt className="text-slate-400 shrink-0">{spec.label}</dt>
                            <dd className="font-mono tabular-nums text-slate-100 text-right">
                              {spec.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenStoreApp(product)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#06090F] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Configure {product.name} in Store</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          </section>

          {/* 3. Side-by-Side Comparison Matrix */}
          <section
            id="compare"
            className="bg-[#070B12]/72 backdrop-blur-md border-t border-b border-white/10"
          >
            <div className={`${containerClass} mx-auto px-6 py-16 lg:py-20`}>
              <div className={`flex ${isDesktopMode ? 'flex-row items-end' : 'flex-col md:flex-row md:items-end'} justify-between gap-4 mb-8`}>
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-[#2CF6DC]">
                    Hardware Matrix
                  </p>
                  <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    Compare VG-K90, VG-C90, and VG-A90
                  </h2>
                </div>

                <div
                  role="tablist"
                  aria-label="Filter hardware specifications"
                  className="inline-flex items-center gap-1 p-1 bg-[#0B101A] border border-white/12 rounded-lg self-start"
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
                            ? 'bg-white/12 text-[#2CF6DC]'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="overflow-x-auto border border-white/12 rounded-2xl bg-[#080C14]/80">
                <table className="w-full min-w-[700px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                      <th className="py-4 px-5 font-medium w-48">Specification</th>
                      <th className="py-4 px-5 font-semibold text-white">
                        {k90Product?.name ?? 'VG-K90'}{' '}
                        <span className="font-mono tabular-nums text-[#2CF6DC] ml-1.5">
                          ${k90Product?.price ?? 899}
                        </span>
                      </th>
                      <th className="py-4 px-5 font-semibold text-white">
                        {c90Product?.name ?? 'VG-C90'}{' '}
                        <span className="font-mono tabular-nums text-[#2CF6DC] ml-1.5">
                          ${c90Product?.price ?? 649}
                        </span>
                      </th>
                      <th className="py-4 px-5 font-semibold text-white">
                        {a90Product?.name ?? 'VG-A90'}{' '}
                        <span className="font-mono tabular-nums text-[#2CF6DC] ml-1.5">
                          ${a90Product?.price ?? 299}
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-xs sm:text-sm">
                    {visibleComparisonRows.map((row) => (
                      <tr key={row.feature} className="hover:bg-white/[0.03] transition-colors">
                        <td className="py-4 px-5 font-medium text-slate-300">
                          {row.feature}
                        </td>
                        <td className="py-4 px-5 font-mono tabular-nums text-white">
                          {row.k90}
                        </td>
                        <td className="py-4 px-5 font-mono tabular-nums text-slate-200">
                          {row.c90}
                        </td>
                        <td className="py-4 px-5 font-mono tabular-nums text-slate-300">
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
              {/* Brand Motion & Hardware Proof Stage */}
              <div className={`${isDesktopMode ? 'col-span-5' : 'lg:col-span-5'} flex flex-col justify-between bg-[#080C14]/82 backdrop-blur-md border border-white/12 rounded-2xl p-6 sm:p-8 overflow-hidden`}>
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

              {/* Interactive Engineering Pillars */}
              <div className={`${isDesktopMode ? 'col-span-7' : 'lg:col-span-7'} flex flex-col justify-center`}>
                <p className="text-xs font-medium uppercase tracking-widest text-[#2CF6DC]">
                  Hardware Architecture
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
                  Built to hold peak clock speeds past the first 30 minutes
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                  Conventional thin phones drop frames once heat builds around the processor. Vapor Ginn designs every internal layer around airflow, power routing, and direct gamer ergonomics.
                </p>

                <div className="mt-8 divide-y divide-white/10 border-t border-b border-white/10">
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
                                isSelected ? 'text-[#2CF6DC]' : 'text-slate-400 group-hover:text-white'
                              }`}
                            />
                            <div>
                              <h3
                                className={`text-sm sm:text-base font-semibold transition-colors ${
                                  isSelected ? 'text-[#2CF6DC]' : 'text-white'
                                }`}
                              >
                                {pillar.number} {pillar.title}
                              </h3>
                              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                                {pillar.summary}
                              </p>
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 shrink-0 mt-1 transition-transform ${
                              isSelected ? 'rotate-180 text-[#2CF6DC]' : ''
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
                                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                                  {pillar.detail}
                                </p>
                                <p className="text-xs font-mono tabular-nums text-[#2CF6DC]">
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

          {/* 5. Updates, Hardware FAQ & Final Store Launch CTA */}
          <section
            id="updates"
            className="bg-[#070B12]/72 backdrop-blur-md border-t border-white/10"
          >
            <div className={`${containerClass} mx-auto px-6 py-16 lg:py-20 space-y-16`}>
              {/* Updates */}
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-[#2CF6DC]">
                  Company Updates
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Latest from {config.brandName}
                </h2>

                {activeAnnouncements.length > 0 ? (
                  <div className={`mt-6 grid ${isDesktopMode ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2'} gap-6`}>
                    {activeAnnouncements.map((ann) => (
                      <article
                        key={ann.id}
                        className="p-6 rounded-2xl bg-[#0A0F18]/80 border border-white/10"
                      >
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span className="font-medium text-[#2CF6DC]">{ann.label}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{ann.date}</span>
                        </div>
                        <h3 className="mt-2 text-base font-semibold text-white">
                          {ann.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                          {ann.message}
                        </p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-slate-400">
                    No active company announcements at this time.
                  </p>
                )}
              </div>

              {/* Hardware FAQ */}
              <div className={`pt-12 border-t border-white/10 grid ${isDesktopMode ? 'grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'} gap-10`}>
                <div className={isDesktopMode ? 'col-span-4' : 'lg:col-span-4'}>
                  <p className="text-xs font-medium uppercase tracking-widest text-[#2CF6DC]">
                    Hardware FAQ
                  </p>
                  <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
                    Answers before you order
                  </h2>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    Direct specifications, warranty coverage, and store ordering details.
                  </p>
                </div>

                <div className={`${isDesktopMode ? 'col-span-8' : 'lg:col-span-8'} divide-y divide-white/10 border-t border-b border-white/10`}>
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
                          <span className="text-sm sm:text-base font-medium text-white">
                            {item.question}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                              isOpen ? 'rotate-180 text-[#2CF6DC]' : ''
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
                              <p className="pt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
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

              {/* Final Conversion Band */}
              <div className={`p-8 sm:p-10 rounded-2xl bg-[#080C14]/88 border border-white/12 flex ${isDesktopMode ? 'flex-row items-center' : 'flex-col md:flex-row md:items-center'} justify-between gap-6`}>
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-[#2CF6DC]">
                    Vapor Ginn Store App
                  </p>
                  <h2 className="mt-1.5 text-2xl font-bold text-white">
                    Ready to configure your device?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-300 max-w-xl">
                    Enter the Vapor Ginn Store App to choose your finish, manage orders, or message Customer Support directly.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenStoreApp()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#06090F] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Open Store App</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        </main>

        {/* Quiet Footer */}
        <footer className="bg-[#06090F]/85 backdrop-blur-md border-t border-white/10">
          <div className={`${containerClass} mx-auto px-6 py-10 flex ${isDesktopMode ? 'flex-row items-center' : 'flex-col md:flex-row items-start md:items-center'} justify-between gap-6`}>
            <div>
              <p className="text-sm font-semibold text-white">{config.brandName}</p>
              <p className="mt-1 text-xs text-slate-400">
                2-Year Direct Hardware Replacement · {config.supportEmail}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
              <a href="#lineup" className="hover:text-white transition-colors">
                Lineup
              </a>
              <a href="#compare" className="hover:text-white transition-colors">
                Compare
              </a>
              <a href="#engineering" className="hover:text-white transition-colors">
                Engineering
              </a>
              <a href="#updates" className="hover:text-white transition-colors">
                Updates
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <p className="text-xs text-slate-400">© 2026 {config.brandName}</p>
              <button
                type="button"
                onClick={() => setIsDesktopMode((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-[#2CF6DC] transition-colors cursor-pointer"
              >
                {isDesktopMode ? (
                  <Monitor className="w-3.5 h-3.5 text-[#2CF6DC]" aria-hidden="true" />
                ) : (
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{isDesktopMode ? 'Exit Desktop Mode' : 'Desktop Mode'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenStoreApp()}
                className="text-xs font-medium text-[#2CF6DC] hover:underline cursor-pointer"
              >
                Launch Store App
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
