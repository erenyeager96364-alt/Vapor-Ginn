/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  Check,
  Lock,
  Plus,
  SlidersHorizontal,
  LogOut,
  Megaphone,
  RotateCcw,
  WifiOff,
  User as UserIcon,
  Headset,
  MessageSquareText,
  Presentation,
} from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  auth,
  clearDeletedPresentationIds,
  clearGmailAccessToken,
  deletePresentationFromFirestore,
  ensureUserProfile,
  readLocalPresentations,
  saveOrderToFirestore,
  savePresentationToFirestore,
  subscribeOwnerSupportThreads,
  subscribePresentations,
  writeLocalPresentations,
} from './firebase';
import {
  DEFAULT_ANNOUNCEMENTS,
  PRODUCTS as DEFAULT_PRODUCTS,
} from './data/products';
import { DEFAULT_PRESENTATIONS } from './data/presentations';
import { ACCENT_PRESETS, DEFAULT_STORE_CONFIG } from './data/storeConfig';
import {
  Announcement,
  CartItem,
  FinishId,
  OrderReceipt,
  PresentationDeck,
  Product,
  ProductCategory,
  ProductFinish,
  StoreConfig,
} from './types/store';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { NewPhonesPresentation } from './components/NewPhonesPresentation';
import { PresentationsSection } from './components/PresentationsSection';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { OwnerAuthModal } from './components/OwnerAuthModal';
import { OwnerProductModal } from './components/OwnerProductModal';
import { OwnerCustomizeDrawer } from './components/OwnerCustomizeDrawer';
import { OwnerAnnouncementsModal } from './components/OwnerAnnouncementsModal';
import { OwnerPresentationsModal } from './components/OwnerPresentationsModal';
import { PresentationViewerModal } from './components/PresentationViewerModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { WelcomeAuthGate } from './components/WelcomeAuthGate';
import {
  OnboardingStep,
  PostSignInOnboarding,
} from './components/PostSignInOnboarding';
import { AccountModal } from './components/AccountModal';
import { OwnerResetModal } from './components/OwnerResetModal';
import { CustomerSupportDrawer } from './components/CustomerSupportDrawer';
import { OwnerMessagesModal } from './components/OwnerMessagesModal';
import { AmbientVideoLayer } from './components/AmbientVideoLayer';
import { LogoIntroSplash } from './components/LogoIntroSplash';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { soundEngine } from './utils/soundEngine';

const PRODUCTS_STORAGE_KEY = 'vg_store_products_v2';
const CONFIG_STORAGE_KEY = 'vg_store_config_v3';
const ANNOUNCEMENTS_STORAGE_KEY = 'vg_store_announcements_v2';
const OWNER_SESSION_KEY = 'vg_owner_mode_v1';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Product[];
        if (Array.isArray(parsed)) {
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

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep | null>(null);
  const [onboardingUserLabel, setOnboardingUserLabel] = useState('');
  const toastTimerRef = useRef<number | null>(null);

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isProductEditorOpen, setIsProductEditorOpen] = useState(false);
  const [isAnnouncementsOpen, setIsAnnouncementsOpen] = useState(false);
  const [isPresentationsStudioOpen, setIsPresentationsStudioOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isOwnerMessagesOpen, setIsOwnerMessagesOpen] = useState(false);
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [presentations, setPresentations] = useState<PresentationDeck[]>(() =>
    readLocalPresentations()
  );
  const [activePresentation, setActivePresentation] =
    useState<PresentationDeck | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    soundEngine.isEnabled()
  );
  const isOnline = useOnlineStatus();
  const [offlineNoticeDismissed, setOfflineNoticeDismissed] = useState(false);
  const [showLogoIntroSplash, setShowLogoIntroSplash] = useState(false);
  const hasHandledInitialAuthRef = useRef(false);
  const isOwnerModeRef = useRef(isOwnerMode);

  useEffect(() => {
    isOwnerModeRef.current = isOwnerMode;
  }, [isOwnerMode]);

  // Reset signed-in offline modal dismissal when connectivity returns
  useEffect(() => {
    if (isOnline) {
      setOfflineNoticeDismissed(false);
    }
  }, [isOnline]);

  // Clean up toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Listen to Firebase Auth state and play animated VG logo when signed-in user or owner opens the app
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (!hasHandledInitialAuthRef.current) {
        hasHandledInitialAuthRef.current = true;
        if (user || isOwnerModeRef.current) {
          setShowLogoIntroSplash(true);
        }
      }
      if (user) {
        ensureUserProfile(user).catch(() => {
          // Handled in firebase helper if permissions fail
        });
      } else {
        if (!isOwnerModeRef.current) {
          setShowLogoIntroSplash(false);
        }
        clearGmailAccessToken();
      }
    });
    return unsubscribe;
  }, []);

  // Sync unread customer support count while Owner Mode is active
  useEffect(() => {
    if (!isOwnerMode) {
      setUnreadSupportCount(0);
      return;
    }
    const unsub = subscribeOwnerSupportThreads(currentUser, (threads) => {
      setUnreadSupportCount(threads.filter((t) => t.needsReply).length);
    });
    return unsub;
  }, [isOwnerMode, currentUser]);

  // Sync owner-posted presentations (hybrid localStorage + Firestore)
  useEffect(() => {
    const unsub = subscribePresentations(currentUser, (mergedDecks) => {
      setPresentations(mergedDecks);
    });
    return unsub;
  }, [currentUser]);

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
      null,
    [products, storeConfig.flagshipProductId]
  );

  const totalBagCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const availableCategories = useMemo<ProductCategory[]>(() => {
    const present = Array.from(new Set(products.map((p) => p.category)));
    if (selectedCategory !== 'All' && !present.includes(selectedCategory)) {
      present.push(selectedCategory);
    }
    return ['All', ...present];
  }, [products, selectedCategory]);

  const activeFilterCategory = availableCategories.includes(selectedCategory)
    ? selectedCategory
    : 'All';

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesCategory =
        activeFilterCategory === 'All' || product.category === activeFilterCategory;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.shortDesc.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        (product.tag?.toLowerCase().includes(query) ?? false);
      return matchesCategory && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, activeFilterCategory, searchQuery, sortBy]);

  const showFeedback = (message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    soundEngine.setEnabled(next);
    setSoundEnabled(next);
    showFeedback(next ? 'App sounds enabled' : 'App sounds muted');
  };

  const handleAddToCart = (
    product: Product,
    finish: ProductFinish,
    quantity = 1
  ) => {
    soundEngine.playAddToCart();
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
    soundEngine.playTap();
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
    soundEngine.playTap();
    setCartItems((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.finish.id === finishId)
      )
    );
  };

  const handleUnlockOwnerMode = () => {
    soundEngine.playSuccess();
    setIsOwnerMode(true);
    setOnboardingStep(null);
    setShowLogoIntroSplash(true);
    try {
      sessionStorage.setItem(OWNER_SESSION_KEY, 'true');
    } catch {
      // Ignore
    }
    showFeedback('Owner mode unlocked');
  };

  const handleSignOutUser = async () => {
    await signOut(auth);
    clearGmailAccessToken();
    setIsAccountModalOpen(false);
    setIsCartOpen(false);
    setIsSupportOpen(false);
    setIsOwnerMessagesOpen(false);
    setActiveProduct(null);
    setCartItems([]);
    setShowLogoIntroSplash(false);
    setOnboardingStep(null);
    setOnboardingUserLabel('');
    setIsOwnerMode(false);
    setIsCustomizeOpen(false);
    setIsProductEditorOpen(false);
    setIsAnnouncementsOpen(false);
    setIsPresentationsStudioOpen(false);
    setActivePresentation(null);
    setIsResetModalOpen(false);
    try {
      sessionStorage.removeItem(OWNER_SESSION_KEY);
    } catch {
      // Ignore
    }
    showFeedback('Signed out');
  };

  const handleOrderPlaced = (receipt: OrderReceipt) => {
    soundEngine.playSuccess();
    if (currentUser) {
      saveOrderToFirestore(receipt, currentUser.uid).catch(() => {
        // Best-effort Firestore sync alongside local confirmation
      });
    }
  };

  const handleExitOwnerMode = () => {
    setIsOwnerMode(false);
    setIsCustomizeOpen(false);
    setIsProductEditorOpen(false);
    setIsAnnouncementsOpen(false);
    setIsPresentationsStudioOpen(false);
    setIsResetModalOpen(false);
    setIsOwnerMessagesOpen(false);
    try {
      sessionStorage.removeItem(OWNER_SESSION_KEY);
    } catch {
      // Ignore
    }
    showFeedback(currentUser ? 'Returned to customer view' : 'Exited Owner Mode');
  };

  const handleSaveProduct = (savedProduct: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === savedProduct.id);
      if (exists) {
        return prev.map((p) => (p.id === savedProduct.id ? savedProduct : p));
      }
      return [savedProduct, ...prev];
    });
    setActiveProduct((prev) => (prev?.id === savedProduct.id ? savedProduct : prev));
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
    setActiveProduct((prev) => (prev?.id === productId ? null : prev));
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
    clearDeletedPresentationIds();
    setPresentations(DEFAULT_PRESENTATIONS);
    writeLocalPresentations(DEFAULT_PRESENTATIONS);
    setActivePresentation(null);
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
    setBannerDismissed(false);
    setActiveProduct(null);
    setCartItems([]);
    localStorage.removeItem(PRODUCTS_STORAGE_KEY);
    localStorage.removeItem(CONFIG_STORAGE_KEY);
    localStorage.removeItem(ANNOUNCEMENTS_STORAGE_KEY);
    showFeedback('Restored default catalog and storefront settings');
  };

  const handleSavePresentation = (savedDeck: PresentationDeck) => {
    setPresentations((prev) => {
      const base = savedDeck.featured
        ? prev.map((d) => ({ ...d, featured: false }))
        : prev;
      const exists = base.some((d) => d.id === savedDeck.id);
      const next = exists
        ? base.map((d) => (d.id === savedDeck.id ? savedDeck : d))
        : [savedDeck, ...base];
      writeLocalPresentations(next);
      return next;
    });
    setActivePresentation((prev) => (prev?.id === savedDeck.id ? savedDeck : prev));

    void savePresentationToFirestore(savedDeck, currentUser).then((res) => {
      if (res.warning) {
        showFeedback(res.warning);
      } else {
        showFeedback(
          savedDeck.published
            ? `Published "${savedDeck.title}"`
            : `Saved draft "${savedDeck.title}"`
        );
      }
    });
  };

  const handleDeletePresentation = (deckId: string) => {
    const target = presentations.find((d) => d.id === deckId);
    setPresentations((prev) => {
      const next = prev.filter((d) => d.id !== deckId);
      writeLocalPresentations(next);
      return next;
    });
    setActivePresentation((prev) => (prev?.id === deckId ? null : prev));
    void deletePresentationFromFirestore(deckId, currentUser);
    if (target) {
      showFeedback(`Deleted "${target.title}"`);
    }
  };

  const handleResetFilters = () => {
    soundEngine.playTap();
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  const handleFooterCategorySelect = (cat: ProductCategory) => {
    soundEngine.playTap();
    setSelectedCategory(cat);
    const catalogEl = document.getElementById('catalog');
    catalogEl?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOnboardingCategorySelect = (cat: ProductCategory) => {
    soundEngine.playTap();
    setSelectedCategory(cat);
    setOnboardingStep(null);
    window.requestAnimationFrame(() => {
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  if (!authReady) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAFA] dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white p-6">
          <motion.img
            animate={{ scale: [0.96, 1.03, 0.96] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            src="/assets/aistudio/VG_logo_2x_334e486e.png"
            alt={`${storeConfig.brandName} logo`}
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-xl bg-[#0B0D11] object-cover object-[50%_28%] mb-3"
          />
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Loading {storeConfig.brandName}...
          </p>
        </div>
      </MotionConfig>
    );
  }

  // Strictly block store browsing until user signs in or unlocks Owner Mode
  if (!currentUser && !isOwnerMode) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white transition-colors">
          <WelcomeAuthGate
            isOpen={!isAuthModalOpen}
            brandName={storeConfig.brandName}
            onOpenOwnerAuth={() => {
              soundEngine.playModalOpen();
              setIsAuthModalOpen(true);
            }}
            onAuthenticated={(label) => {
              soundEngine.playSuccess();
              setOnboardingUserLabel(label);
              setOnboardingStep('welcome');
              setShowLogoIntroSplash(true);
            }}
          />

          <OwnerAuthModal
            isOpen={isAuthModalOpen}
            onClose={() => {
              soundEngine.playModalClose();
              setIsAuthModalOpen(false);
            }}
            onUnlock={handleUnlockOwnerMode}
          />

          {!isOnline && (
            <div
              role="status"
              aria-live="polite"
              className="fixed bottom-5 left-5 z-[60] flex items-center gap-2.5 px-3.5 py-2 bg-amber-600 text-white text-xs font-medium rounded-lg shadow-lg"
            >
              <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Sorry, you&apos;re offline at the moment</span>
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#0B0D11] text-white hover:bg-slate-800 rounded transition-colors cursor-pointer"
              >
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>Owner Bypass</span>
              </button>
            </div>
          )}

          <AnimatePresence>
            {toastMessage && (
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                role="status"
                aria-live="polite"
                className="fixed bottom-5 right-5 z-[60] flex items-center gap-3 px-4 py-3 bg-[#0B0D11] dark:bg-white text-white dark:text-[#0B0D11] text-xs font-medium rounded-lg shadow-lg"
              >
                <Check
                  className="w-4 h-4 text-[#2CF6DC] dark:text-[#0D9488] shrink-0"
                  aria-hidden="true"
                />
                <span>{toastMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    );
  }

  const showFloatingSupport = Boolean(
    !isOwnerMode &&
      currentUser &&
      !showLogoIntroSplash &&
      !onboardingStep &&
      !isSupportOpen &&
      !isCartOpen &&
      !activeProduct &&
      !activePresentation &&
      !isPresentationsStudioOpen &&
      !isAccountModalOpen &&
      !isAuthModalOpen
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#06090F] text-[#0B0D11] dark:text-white transition-colors">
        {/* Full-Page Fixed Animated Background (VG_background_lite) */}
        {storeConfig.themeMode === 'dark' && (
          <AmbientVideoLayer
            variant="loop-only"
            paused={Boolean(
              showLogoIntroSplash ||
                onboardingStep ||
                activeProduct ||
                activePresentation ||
                isPresentationsStudioOpen ||
                isAuthModalOpen
            )}
            className="fixed inset-0 z-0"
            overlayClassName="bg-[linear-gradient(180deg,rgba(6,9,15,0.46)_0%,rgba(6,9,15,0.26)_48%,rgba(6,9,15,0.68)_100%)]"
          />
        )}

        <div className="relative z-10 min-h-screen flex flex-col">
        {/* Slim Dismissible Top Announcement Banner (<= 40px) */}
        {bannerAnnouncement && !bannerDismissed && (
          <div className="bg-[#070B12]/85 backdrop-blur-md text-white border-b border-white/10">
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
          currentUser={currentUser}
          isOwnerMode={isOwnerMode}
          unreadSupportCount={unreadSupportCount}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onOpenCart={() => {
            soundEngine.playModalOpen();
            setIsCartOpen(true);
          }}
          onOpenAccount={() => {
            soundEngine.playModalOpen();
            setIsAccountModalOpen(true);
          }}
          onOpenSupport={() => {
            soundEngine.playModalOpen();
            setIsSupportOpen(true);
          }}
          onOpenOwnerMessages={() => {
            soundEngine.playModalOpen();
            setIsOwnerMessagesOpen(true);
          }}
        />

        {/* Slim Owner Mode Action Bar */}
        {isOwnerMode && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#090E17]/82 backdrop-blur-md text-white border-b border-white/10"
          >
            <div className="max-w-7xl mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-slate-300">
                Owner Mode — Manage products, customer messages, announcements, and design
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playModalOpen();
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
                  onClick={() => {
                    soundEngine.playModalOpen();
                    setIsOwnerMessagesOpen(true);
                  }}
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
                  onClick={() => {
                    soundEngine.playModalOpen();
                    setIsAnnouncementsOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/10 hover:bg-white/20 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Announcements</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playModalOpen();
                    setIsPresentationsStudioOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/10 hover:bg-white/20 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Presentation className="w-3.5 h-3.5 text-[#2CF6DC]" aria-hidden="true" />
                  <span>Presentations</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playModalOpen();
                    setIsCustomizeOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/10 hover:bg-white/20 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Customize App</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playModalOpen();
                    setIsResetModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-300 bg-red-500/15 hover:bg-red-500/25 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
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
          </motion.div>
        )}

      <main className="flex-1">
        {/* Section 1: Storefront Hero */}
        <Hero
          config={storeConfig}
          flagshipProduct={flagshipProduct}
          onSelectProduct={(prod) => {
            soundEngine.playModalOpen();
            setActiveProduct(prod);
          }}
        />

        {/* Section 1B: 2026 New Phones Interactive Presentation */}
        <NewPhonesPresentation
          products={products}
          accentPreset={storeConfig.accentPreset}
          onInspectProduct={(prod) => {
            soundEngine.playModalOpen();
            setActiveProduct(prod);
          }}
          onAddToCart={(prod, finish) => handleAddToCart(prod, finish, 1)}
        />

        {/* Section 2: Filterable Hardware Catalog */}
        <section id="catalog" className="max-w-7xl mx-auto px-6 py-14 lg:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0D11] dark:text-white">
                Device Lineup
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Performance smartphones engineered with sustained cooling, high-refresh displays, and side charging.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Showing {filteredProducts.length} of {products.length} products
              </p>

              {!isOwnerMode && currentUser && (
                <button
                  type="button"
                  onClick={() => setIsAccountModalOpen(true)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-xs bg-white dark:bg-[#0A0F18]/75 dark:backdrop-blur-md border border-slate-200 dark:border-white/15 hover:border-slate-300 dark:hover:border-[#2CF6DC]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5 text-slate-500 dark:text-[#2CF6DC]" aria-hidden="true" />
                  <span className="font-medium text-[#0B0D11] dark:text-white max-w-[140px] truncate">
                    {currentUser.displayName || currentUser.email}
                  </span>
                </button>
              )}

              {!isOwnerMode ? (
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0A0F18]/75 dark:backdrop-blur-md border border-slate-200 dark:border-white/15 hover:border-slate-300 dark:hover:border-[#2CF6DC]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
            {/* Category Tabs with Sliding Motion Indicator */}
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
                    onClick={() => {
                      soundEngine.playTap();
                      setSelectedCategory(category);
                    }}
                    className={`relative px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} ${
                      isActive
                        ? 'text-[#0B0D11] dark:text-[#2CF6DC]'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="catalog-active-tab"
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
                  className={`w-full pl-9 pr-8 py-2 text-sm bg-white dark:bg-[#0A0F18]/75 dark:backdrop-blur-md text-[#0B0D11] dark:text-white border border-slate-200 dark:border-white/15 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 ${accent.ringClass}`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTap();
                      setSearchQuery('');
                    }}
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
                onChange={(e) => {
                  soundEngine.playTap();
                  setSortBy(e.target.value as SortOption);
                }}
                className={`px-3.5 py-2 text-sm bg-white dark:bg-[#0A0F18]/75 dark:backdrop-blur-md border border-slate-200 dark:border-white/15 rounded-lg text-[#0B0D11] dark:text-white focus:outline-none focus:ring-2 ${accent.ringClass} cursor-pointer`}
              >
                <option value="featured" className="bg-[#0B0D11] text-white">Sort: Featured</option>
                <option value="price-asc" className="bg-[#0B0D11] text-white">Price: Low to High</option>
                <option value="price-desc" className="bg-[#0B0D11] text-white">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* 3-Column Animated Product Grid */}
          {filteredProducts.length > 0 ? (
            <motion.div
              layout
              className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
            >
              <AnimatePresence>
                {filteredProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    accentPreset={storeConfig.accentPreset}
                    isOwnerMode={isOwnerMode}
                    onInspect={(prod) => {
                      soundEngine.playModalOpen();
                      setActiveProduct(prod);
                    }}
                    onQuickAdd={(prod, finish) => handleAddToCart(prod, finish, 1)}
                    onEditProduct={(prod) => {
                      soundEngine.playModalOpen();
                      setEditingProduct(prod);
                      setIsProductEditorOpen(true);
                    }}
                    onDeleteProduct={handleDeleteProduct}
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
                  ? `Browse all available ${storeConfig.brandName} devices or check back as new gear is added.`
                  : 'Try clearing the search query or switching to All Devices.'}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 px-4 py-2 text-xs font-medium text-white bg-[#0B0D11] dark:bg-white dark:text-[#0B0D11] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Show All Devices
              </button>
            </div>
          )}
        </section>

        {/* Section 2B: Owner-Posted PowerPoint Presentations */}
        <PresentationsSection
          presentations={presentations}
          accentPreset={storeConfig.accentPreset}
          isOwnerMode={isOwnerMode}
          onOpenViewer={(deck) => {
            soundEngine.playModalOpen();
            setActivePresentation(deck);
          }}
          onOpenStudio={() => {
            soundEngine.playModalOpen();
            setIsPresentationsStudioOpen(true);
          }}
        />

        {/* Section 3: Engineering & Company Announcements */}
        <section
          id="engineering"
          className="bg-white/90 dark:bg-[#070B12]/62 dark:backdrop-blur-md border-t border-b border-slate-200 dark:border-white/10"
        >
          <div className="max-w-7xl mx-auto px-6 py-14 lg:py-16 space-y-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-5 relative bg-[#080C14]/90 dark:bg-[#080C14]/70 border border-white/12 rounded-xl p-8 flex flex-col items-center justify-center text-center overflow-hidden min-h-[280px] shadow-[0_0_40px_-16px_rgba(44,246,220,0.2)]">
                <img
                  src="/assets/aistudio/VG_logo_2x_334e486e.png"
                  alt={`${storeConfig.brandName} brand mark`}
                  referrerPolicy="no-referrer"
                  className="relative z-10 w-56 h-56 object-contain mix-blend-screen"
                />
              </div>

              <div className="lg:col-span-7">
                <p
                  className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}
                >
                  Design Philosophy
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0D11] dark:text-white text-balance">
                  Built for sustained frame rates without thermal throttling.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  Every {storeConfig.brandName} device pairs purpose-built cooling architecture with ergonomic side ports, direct audio, and high-refresh panels tuned for marathon sessions.
                </p>

                <div className="mt-8 divide-y divide-slate-200 dark:divide-white/10 border-t border-b border-slate-200 dark:border-white/10">
                  <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                      01. Active Fan & Vapor Chamber Cooling
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 sm:text-right max-w-md">
                      From graphite sheets on VG-A90 to the built-in fan and vapor chamber inside VG-K90.
                    </p>
                  </div>
                  <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                      02. Side Port & Bypass Charging
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 sm:text-right max-w-md">
                      Keep cables clear of your grip while powering the motherboard directly to preserve battery health.
                    </p>
                  </div>
                  <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                      03. High-Refresh Displays & Direct Audio
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 sm:text-right max-w-md">
                      Up to 240Hz AMOLED clarity paired with dual stereo speakers and a zero-latency 3.5mm headphone jack.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Company Announcements Feed */}
            <div
              id="announcements"
              className="pt-10 border-t border-slate-200 dark:border-white/10"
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
                      className="p-5 rounded-xl bg-[#FAFAFA] dark:bg-[#0A0F18]/75 border border-slate-200 dark:border-white/10"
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
      <footer id="support" className="bg-[#FAFAFA]/90 dark:bg-[#06090F]/75 dark:backdrop-blur-md border-t border-slate-200 dark:border-white/10">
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
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              © 2026 {storeConfig.brandName}
            </p>
            <PWAInstallButton />
            {!isOwnerMode && (
              <button
                type="button"
                onClick={() => setIsSupportOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white transition-colors cursor-pointer"
              >
                <Headset className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Customer Support</span>
              </button>
            )}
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
          className="fixed bottom-5 left-5 z-40 flex items-center gap-2.5 px-3.5 py-2 bg-amber-600 text-white text-xs font-medium rounded-lg shadow-lg"
        >
          <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            {isOwnerMode
              ? 'Offline Mode — Owner access active'
              : currentUser
              ? "Sorry, you're offline at the moment"
              : 'Offline Mode — Cached store available'}
          </span>
          {!isOwnerMode && (
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#0B0D11] text-white hover:bg-slate-800 rounded transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>Owner Bypass</span>
            </button>
          )}
        </div>
      )}

      {/* Signed-In User Offline Message Modal */}
      <AnimatePresence>
        {currentUser &&
          !isOnline &&
          !offlineNoticeDismissed &&
          !isOwnerMode &&
          !isAuthModalOpen &&
          !showLogoIntroSplash && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[55] flex items-center justify-center p-4 bg-[#0B0D11]/60 backdrop-blur-xs"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="signed-in-offline-title"
            aria-describedby="signed-in-offline-desc"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="w-full max-w-md bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 text-center"
            >
              <div className="mx-auto w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
                <WifiOff className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2
                id="signed-in-offline-title"
                className="text-lg font-bold tracking-tight text-[#0B0D11] dark:text-white"
              >
                Sorry, you&apos;re offline at the moment.
              </h2>
              <p
                id="signed-in-offline-desc"
                className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
              >
                Please check your internet connection to sync live updates, complete checkout, or chat with customer support. Store owners can use Owner Bypass to continue managing the app offline.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof navigator !== 'undefined' && navigator.onLine) {
                      setOfflineNoticeDismissed(true);
                      showFeedback('Back online');
                    } else {
                      showFeedback("Sorry, you're still offline at the moment");
                    }
                  }}
                  className={`w-full sm:w-auto px-4 py-2.5 text-xs font-medium text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors cursor-pointer`}
                >
                  Check Connection
                </button>
                <button
                  type="button"
                  onClick={() => setOfflineNoticeDismissed(true)}
                  className="w-full sm:w-auto px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  Browse Offline
                </button>
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#0B0D11] dark:bg-[#2CF6DC] dark:text-[#0B0D11] hover:bg-slate-800 dark:hover:bg-[#57f8e3] rounded-lg transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Owner Bypass</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Customer Support Launcher */}
      <AnimatePresence>
        {showFloatingSupport && (
          <motion.button
            initial={{ opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.92 }}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            type="button"
            onClick={() => {
              soundEngine.playModalOpen();
              setIsSupportOpen(true);
            }}
            className={`fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 text-xs font-semibold text-white bg-[#0B0D11] dark:bg-[#2CF6DC] dark:text-[#0B0D11] hover:bg-slate-800 dark:hover:bg-[#57f8e3] rounded-xl shadow-xl border border-white/10 dark:border-transparent whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
          >
            <Headset className="w-4 h-4 text-[#2CF6DC] dark:text-[#0B0D11]" aria-hidden="true" />
            <span>Customer Support</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Subtle Non-Blocking Feedback Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            role="status"
            aria-live="polite"
            className={`fixed ${
              showFloatingSupport ? 'bottom-20' : 'bottom-5'
            } right-5 z-40 flex items-center gap-3 px-4 py-3 bg-[#0B0D11] dark:bg-white text-white dark:text-[#0B0D11] text-xs font-medium rounded-lg shadow-lg`}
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product Detail Modal */}
      <ProductModal
        product={activeProduct}
        accentPreset={storeConfig.accentPreset}
        onClose={() => {
          soundEngine.playModalClose();
          setActiveProduct(null);
        }}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        defaultName={currentUser?.displayName ?? ''}
        defaultEmail={currentUser?.email ?? ''}
        onOrderPlaced={handleOrderPlaced}
        onClose={() => {
          soundEngine.playModalClose();
          setIsCartOpen(false);
        }}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />

      {/* Post-Sign-In Welcome & Electronics Category Onboarding */}
      <PostSignInOnboarding
        step={onboardingStep}
        brandName={storeConfig.brandName}
        userLabel={
          currentUser?.displayName || currentUser?.email || onboardingUserLabel
        }
        accentPreset={storeConfig.accentPreset}
        products={products}
        onAdvanceToCategories={() => {
          soundEngine.playTap();
          setOnboardingStep('category');
        }}
        onSelectCategory={handleOnboardingCategorySelect}
      />

      {/* Owner Password Modal */}
      <OwnerAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          soundEngine.playModalClose();
          setIsAuthModalOpen(false);
        }}
        onUnlock={handleUnlockOwnerMode}
      />

      {/* Owner Add / Edit Product Modal */}
      <OwnerProductModal
        isOpen={isProductEditorOpen}
        editingProduct={editingProduct}
        onClose={() => {
          soundEngine.playModalClose();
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
        onClose={() => {
          soundEngine.playModalClose();
          setIsAnnouncementsOpen(false);
        }}
        onSaveAnnouncement={handleSaveAnnouncement}
        onDeleteAnnouncement={handleDeleteAnnouncement}
        onTogglePin={handleTogglePinAnnouncement}
      />

      {/* Owner PowerPoint Presentation Studio */}
      <OwnerPresentationsModal
        isOpen={isPresentationsStudioOpen}
        presentations={presentations}
        defaultAuthorName={
          currentUser?.displayName || currentUser?.email || 'Vapor Ginn Team'
        }
        onClose={() => {
          soundEngine.playModalClose();
          setIsPresentationsStudioOpen(false);
        }}
        onSavePresentation={handleSavePresentation}
        onDeletePresentation={handleDeletePresentation}
        onPreviewPresentation={(deck) => {
          soundEngine.playModalOpen();
          setActivePresentation(deck);
        }}
      />

      {/* Customer Fullscreen PowerPoint Slide Viewer */}
      <PresentationViewerModal
        deck={activePresentation}
        onClose={() => {
          soundEngine.playModalClose();
          setActivePresentation(null);
        }}
      />

      {/* Owner Customize App Drawer */}
      <OwnerCustomizeDrawer
        isOpen={isCustomizeOpen}
        config={storeConfig}
        products={products}
        onClose={() => {
          soundEngine.playModalClose();
          setIsCustomizeOpen(false);
        }}
        onUpdateConfig={setStoreConfig}
        onRequestReset={() => setIsResetModalOpen(true)}
      />

      {/* Account Details & Log Out Modal */}
      <AccountModal
        isOpen={isAccountModalOpen}
        user={currentUser}
        brandName={storeConfig.brandName}
        accentPreset={storeConfig.accentPreset}
        isOwnerMode={isOwnerMode}
        onClose={() => {
          soundEngine.playModalClose();
          setIsAccountModalOpen(false);
        }}
        onLogOut={handleSignOutUser}
        onOpenSignIn={handleExitOwnerMode}
        onExitOwnerMode={handleExitOwnerMode}
      />

      {/* Password-Protected Owner Reset Modal */}
      <OwnerResetModal
        isOpen={isResetModalOpen}
        onClose={() => {
          soundEngine.playModalClose();
          setIsResetModalOpen(false);
        }}
        onConfirmReset={handleResetAll}
      />

      {/* Customer Support Live Chat Drawer */}
      <CustomerSupportDrawer
        isOpen={isSupportOpen}
        user={currentUser}
        brandName={storeConfig.brandName}
        accentPreset={storeConfig.accentPreset}
        onClose={() => {
          soundEngine.playModalClose();
          setIsSupportOpen(false);
        }}
        onNotifyToast={showFeedback}
      />

      {/* Owner Mode Customer Messages Inbox */}
      <OwnerMessagesModal
        isOpen={isOwnerMessagesOpen}
        currentUser={currentUser}
        accentPreset={storeConfig.accentPreset}
        onClose={() => {
          soundEngine.playModalClose();
          setIsOwnerMessagesOpen(false);
        }}
        onNotifyToast={showFeedback}
      />

      {/* Animated Logo Intro Splash when Signed-In User Opens App */}
      <LogoIntroSplash
        isOpen={showLogoIntroSplash && !onboardingStep}
        brandName={storeConfig.brandName}
        onComplete={() => setShowLogoIntroSplash(false)}
      />
        </div>
      </div>
    </MotionConfig>
  );
}
