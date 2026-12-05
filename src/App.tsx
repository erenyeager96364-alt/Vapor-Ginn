/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Headset,
  Lock,
  WifiOff,
} from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  auth,
  clearGmailAccessToken,
  ensureUserProfile,
  saveOrderToFirestore,
  subscribeOwnerSupportThreads,
} from './firebase';
import {
  DEFAULT_ANNOUNCEMENTS,
  PRODUCTS as DEFAULT_PRODUCTS,
} from './data/products';
import { ACCENT_PRESETS, DEFAULT_STORE_CONFIG } from './data/storeConfig';
import {
  Announcement,
  CartItem,
  FinishId,
  OrderReceipt,
  Product,
  ProductCategory,
  ProductFinish,
  StoreConfig,
} from './types/store';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { OwnerAuthModal } from './components/OwnerAuthModal';
import { OwnerProductModal } from './components/OwnerProductModal';
import { OwnerCustomizeDrawer } from './components/OwnerCustomizeDrawer';
import { OwnerAnnouncementsModal } from './components/OwnerAnnouncementsModal';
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
import { BrandWebsite, WebsiteSortOption } from './components/BrandWebsite';
import { useOnlineStatus } from './hooks/useOnlineStatus';

const PRODUCTS_STORAGE_KEY = 'vg_store_products_v2';
const CONFIG_STORAGE_KEY = 'vg_store_config_v3';
const ANNOUNCEMENTS_STORAGE_KEY = 'vg_store_announcements_v2';
const OWNER_SESSION_KEY = 'vg_owner_mode_v1';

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
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep | null>(null);
  const [onboardingUserLabel, setOnboardingUserLabel] = useState('');
  const [pendingSupportAfterAuth, setPendingSupportAfterAuth] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isProductEditorOpen, setIsProductEditorOpen] = useState(false);
  const [isAnnouncementsOpen, setIsAnnouncementsOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isOwnerMessagesOpen, setIsOwnerMessagesOpen] = useState(false);
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<WebsiteSortOption>('featured');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const isOnline = useOnlineStatus();
  const [offlineNoticeDismissed, setOfflineNoticeDismissed] = useState(false);
  const [showLogoIntroSplash, setShowLogoIntroSplash] = useState(false);
  const [isBrandReelPlaying, setIsBrandReelPlaying] = useState(false);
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

  // Listen to Firebase Auth state and play animated VG logo when signed-in user or owner opens the site
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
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

  // Open customer support automatically if requested before sign-in
  useEffect(() => {
    if (
      pendingSupportAfterAuth &&
      currentUser &&
      !onboardingStep &&
      !showLogoIntroSplash
    ) {
      setPendingSupportAfterAuth(false);
      setIsSupportOpen(true);
    }
  }, [pendingSupportAfterAuth, currentUser, onboardingStep, showLogoIntroSplash]);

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
    setIsSignInModalOpen(false);
    setPendingSupportAfterAuth(false);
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
    setPendingSupportAfterAuth(false);
    setActiveProduct(null);
    setCartItems([]);
    setShowLogoIntroSplash(false);
    setOnboardingStep(null);
    setOnboardingUserLabel('');
    setIsOwnerMode(false);
    setIsCustomizeOpen(false);
    setIsProductEditorOpen(false);
    setIsAnnouncementsOpen(false);
    setIsResetModalOpen(false);
    try {
      sessionStorage.removeItem(OWNER_SESSION_KEY);
    } catch {
      // Ignore
    }
    showFeedback('Signed out');
  };

  const handleOrderPlaced = (receipt: OrderReceipt) => {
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
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
    setBannerDismissed(false);
    setActiveProduct(null);
    setCartItems([]);
    localStorage.removeItem(PRODUCTS_STORAGE_KEY);
    localStorage.removeItem(CONFIG_STORAGE_KEY);
    localStorage.removeItem(ANNOUNCEMENTS_STORAGE_KEY);
    showFeedback('Restored default catalog and site settings');
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  const handleOnboardingCategorySelect = (cat: ProductCategory) => {
    setSelectedCategory(cat);
    setOnboardingStep(null);
    window.requestAnimationFrame(() => {
      document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const handleOpenSupport = () => {
    if (!currentUser) {
      setPendingSupportAfterAuth(true);
      setIsSignInModalOpen(true);
      showFeedback('Sign in to start a live support chat');
      return;
    }
    setIsSupportOpen(true);
  };

  const handleOpenAccountOrSignIn = () => {
    if (currentUser || isOwnerMode) {
      setIsAccountModalOpen(true);
    } else {
      setIsSignInModalOpen(true);
    }
  };

  const showFloatingSupport = Boolean(
    !isOwnerMode &&
      currentUser &&
      !showLogoIntroSplash &&
      !onboardingStep &&
      !isSupportOpen &&
      !isCartOpen &&
      !activeProduct &&
      !isAccountModalOpen &&
      !isAuthModalOpen &&
      !isSignInModalOpen
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#06090F] text-[#0B0D11] dark:text-white transition-colors overflow-x-hidden">
        {/* Full-Page Fixed Animated Background (VG_background_lite) */}
        {storeConfig.themeMode === 'dark' && (
          <AmbientVideoLayer
            variant="loop-only"
            paused={Boolean(
              showLogoIntroSplash ||
                onboardingStep ||
                activeProduct ||
                isAuthModalOpen ||
                isSignInModalOpen ||
                isBrandReelPlaying
            )}
            className="fixed inset-0 z-0"
            overlayClassName="bg-[linear-gradient(180deg,rgba(6,9,15,0.48)_0%,rgba(6,9,15,0.28)_48%,rgba(6,9,15,0.72)_100%)]"
          />
        )}

        {/* Complete Unified Website */}
        <BrandWebsite
          config={storeConfig}
          products={products}
          filteredProducts={filteredProducts}
          availableCategories={availableCategories}
          activeFilterCategory={activeFilterCategory}
          searchQuery={searchQuery}
          sortBy={sortBy}
          bannerAnnouncement={bannerAnnouncement}
          bannerDismissed={bannerDismissed}
          activeAnnouncements={activeAnnouncements}
          cartCount={totalBagCount}
          currentUser={currentUser}
          isOwnerMode={isOwnerMode}
          unreadSupportCount={unreadSupportCount}
          onDismissBanner={() => setBannerDismissed(true)}
          onSelectCategory={setSelectedCategory}
          onSearchChange={setSearchQuery}
          onSortChange={setSortBy}
          onResetFilters={handleResetFilters}
          onSelectProduct={setActiveProduct}
          onQuickAdd={(prod, finish) => handleAddToCart(prod, finish, 1)}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenAccountOrSignIn={handleOpenAccountOrSignIn}
          onOpenSupport={handleOpenSupport}
          onOpenOwnerAuth={() => setIsAuthModalOpen(true)}
          onOpenOwnerMessages={() => setIsOwnerMessagesOpen(true)}
          onOpenNewProduct={() => {
            setEditingProduct(null);
            setIsProductEditorOpen(true);
          }}
          onEditProduct={(prod) => {
            setEditingProduct(prod);
            setIsProductEditorOpen(true);
          }}
          onDeleteProduct={handleDeleteProduct}
          onOpenAnnouncements={() => setIsAnnouncementsOpen(true)}
          onOpenCustomize={() => setIsCustomizeOpen(true)}
          onOpenReset={() => setIsResetModalOpen(true)}
          onExitOwnerMode={handleExitOwnerMode}
          onBrandReelPlayingChange={setIsBrandReelPlaying}
        />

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
                : 'Offline Mode — Cached site available'}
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
                    Please check your internet connection to sync live updates, complete checkout, or chat with customer support. Store owners can use Owner Bypass to continue managing the site offline.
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
              onClick={handleOpenSupport}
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
          onClose={() => setActiveProduct(null)}
          onAddToCart={handleAddToCart}
        />

        {/* Slide-Over Cart & Checkout Drawer */}
        <CartDrawer
          isOpen={isCartOpen}
          items={cartItems}
          defaultName={currentUser?.displayName ?? ''}
          defaultEmail={currentUser?.email ?? ''}
          onOrderPlaced={handleOrderPlaced}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearCart={() => setCartItems([])}
        />

        {/* Customer Sign-In / Sign-Up Modal */}
        <WelcomeAuthGate
          isOpen={isSignInModalOpen && !currentUser}
          brandName={storeConfig.brandName}
          onOpenOwnerAuth={() => {
            setIsSignInModalOpen(false);
            setIsAuthModalOpen(true);
          }}
          onBackToWebsite={() => {
            setIsSignInModalOpen(false);
            setPendingSupportAfterAuth(false);
          }}
          onAuthenticated={(label) => {
            setIsSignInModalOpen(false);
            setOnboardingUserLabel(label);
            setOnboardingStep('welcome');
            setShowLogoIntroSplash(true);
          }}
        />

        {/* Post-Sign-In Welcome & Category Onboarding */}
        <PostSignInOnboarding
          step={onboardingStep}
          brandName={storeConfig.brandName}
          userLabel={
            currentUser?.displayName || currentUser?.email || onboardingUserLabel
          }
          accentPreset={storeConfig.accentPreset}
          products={products}
          onAdvanceToCategories={() => setOnboardingStep('category')}
          onSelectCategory={handleOnboardingCategorySelect}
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

        {/* Owner Customize Site Drawer */}
        <OwnerCustomizeDrawer
          isOpen={isCustomizeOpen}
          config={storeConfig}
          products={products}
          onClose={() => setIsCustomizeOpen(false)}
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
          onClose={() => setIsAccountModalOpen(false)}
          onLogOut={handleSignOutUser}
          onOpenSignIn={() => {
            handleExitOwnerMode();
            setIsSignInModalOpen(true);
          }}
          onExitOwnerMode={handleExitOwnerMode}
        />

        {/* Password-Protected Owner Reset Modal */}
        <OwnerResetModal
          isOpen={isResetModalOpen}
          onClose={() => setIsResetModalOpen(false)}
          onConfirmReset={handleResetAll}
        />

        {/* Customer Support Live Chat Drawer */}
        <CustomerSupportDrawer
          isOpen={isSupportOpen}
          user={currentUser}
          brandName={storeConfig.brandName}
          accentPreset={storeConfig.accentPreset}
          onClose={() => setIsSupportOpen(false)}
          onNotifyToast={showFeedback}
        />

        {/* Owner Mode Customer Messages Inbox */}
        <OwnerMessagesModal
          isOpen={isOwnerMessagesOpen}
          currentUser={currentUser}
          accentPreset={storeConfig.accentPreset}
          onClose={() => setIsOwnerMessagesOpen(false)}
          onNotifyToast={showFeedback}
        />

        {/* Animated Logo Intro Splash when Signed-In User or Owner Opens Site */}
        <LogoIntroSplash
          isOpen={showLogoIntroSplash && !onboardingStep}
          brandName={storeConfig.brandName}
          onComplete={() => setShowLogoIntroSplash(false)}
        />
      </div>
    </MotionConfig>
  );
}
