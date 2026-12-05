import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  clearAllMedia,
  deleteMediaById,
  exportAllMediaAsBase64,
  getMediaRecord,
  importMediaFromBase64,
} from '../services/mediaDb';
import { DEFAULT_SETTINGS, getSampleProducts } from '../services/sampleData';
import type { BackupPayload, CartItem, MediaRef, Product, ProductColor, StoreSettings } from '../types';

const PRODUCTS_KEY = 'ved_fashion_products_v4';
const SETTINGS_KEY = 'ved_fashion_settings_v3';
const CART_KEY = 'ved_fashion_cart';
const WISHLIST_KEY = 'ved_fashion_wishlist';
const ADMIN_AUTH_KEY = 'ved_fashion_admin_auth';
const ADMIN_PASS_HASH_KEY = 'ved_fashion_admin_pass_hash';
const ADMIN_SESSION_EXP_KEY = 'ved_fashion_admin_exp';
const THEME_KEY = 'ved_fashion_theme_v4';
const SYNC_CHANNEL = 'ved_fashion_sync';
const SESSION_DURATION_MS = 30 * 60 * 1000; // 30 minutes
// SHA-256 of "admin123"
const DEFAULT_ADMIN_PASS_HASH = '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9';

async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return text;
}

export type BrandTheme = 'portfolio' | 'black';

interface StoreContextValue {
  theme: BrandTheme;
  setTheme: (theme: BrandTheme) => void;
  products: Product[];
  publishedProducts: Product[];
  settings: StoreSettings;
  cart: CartItem[];
  wishlist: string[];
  isAdmin: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  mediaUrlMap: Record<string, string>;
  resolveMediaUrl: (ref: MediaRef | undefined) => string;
  ensureMediaLoaded: (refs: MediaRef[]) => void;

  // Cart & Wishlist
  addToCart: (productId: string, size: string, color: ProductColor, quantity?: number) => void;
  updateCartQuantity: (productId: string, size: string, colorName: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string, colorName: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Admin Auth
  loginAdmin: (username: string, password: string) => Promise<boolean>;
  changeAdminPassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  logoutAdmin: () => void;

  // Admin Product Management
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => Promise<void>;
  togglePublish: (id: string) => void;
  updateSettings: (updates: Partial<StoreSettings>) => void;

  // Backup & Reset
  exportBackup: () => Promise<BackupPayload>;
  importBackup: (payload: BackupPayload) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const stored = readJson<Product[] | null>(PRODUCTS_KEY, null);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      // If only old mixed sample products exist, migrate cleanly to Men-only sample catalog
      const onlyOldSamples = stored.every((p) => p.id.startsWith('ved-prod-'));
      if (!onlyOldSamples) return stored;
    }
    const samples = getSampleProducts();
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(samples));
    return samples;
  });

  const [settings, setSettings] = useState<StoreSettings>(() => {
    const stored = readJson<Partial<StoreSettings> | null>(SETTINGS_KEY, null);
    return { ...DEFAULT_SETTINGS, ...(stored || {}) };
  });

  const [cart, setCart] = useState<CartItem[]>(() => readJson<CartItem[]>(CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readJson<string[]>(WISHLIST_KEY, []));
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    if (localStorage.getItem(ADMIN_AUTH_KEY) !== 'true') return false;
    const exp = Number(localStorage.getItem(ADMIN_SESSION_EXP_KEY) || 0);
    if (exp && Date.now() > exp) {
      localStorage.removeItem(ADMIN_AUTH_KEY);
      localStorage.removeItem(ADMIN_SESSION_EXP_KEY);
      return false;
    }
    return true;
  });
  const [theme, setThemeState] = useState<BrandTheme>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'portfolio' || saved === 'black' ? saved : 'portfolio';
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  const setTheme = useCallback((next: BrandTheme) => {
    setThemeState(next);
    localStorage.setItem(THEME_KEY, next);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const [mediaUrlMap, setMediaUrlMap] = useState<Record<string, string>>({});
  const loadingMediaRef = useRef<Set<string>>(new Set());
  const channelRef = useRef<BroadcastChannel | null>(null);

  // Sync across tabs
  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(SYNC_CHANNEL);
      channelRef.current = ch;
      ch.onmessage = (event) => {
        if (event.data?.type === 'PRODUCTS_UPDATED') {
          setProducts(readJson<Product[]>(PRODUCTS_KEY, getSampleProducts()));
        } else if (event.data?.type === 'SETTINGS_UPDATED') {
          setSettings({ ...DEFAULT_SETTINGS, ...readJson<StoreSettings>(SETTINGS_KEY, DEFAULT_SETTINGS) });
        }
      };
      return () => ch.close();
    }
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === PRODUCTS_KEY && e.newValue) {
        setProducts(JSON.parse(e.newValue));
      } else if (e.key === SETTINGS_KEY && e.newValue) {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(e.newValue) });
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const persistProducts = useCallback((next: Product[]) => {
    setProducts(next);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(next));
    channelRef.current?.postMessage({ type: 'PRODUCTS_UPDATED' });
  }, []);

  const persistSettings = useCallback((next: StoreSettings) => {
    setSettings(next);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    channelRef.current?.postMessage({ type: 'SETTINGS_UPDATED' });
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  const ensureMediaLoaded = useCallback(
    (refs: MediaRef[]) => {
      for (const ref of refs) {
        if (ref.fallbackUrl || mediaUrlMap[ref.id] || loadingMediaRef.current.has(ref.id)) {
          continue;
        }
        loadingMediaRef.current.add(ref.id);
        getMediaRecord(ref.id)
          .then((record) => {
            if (record?.blob) {
              const objUrl = URL.createObjectURL(record.blob);
              setMediaUrlMap((prev) => ({ ...prev, [ref.id]: objUrl }));
            }
          })
          .catch(() => {
            // ignore missing media
          })
          .finally(() => {
            loadingMediaRef.current.delete(ref.id);
          });
      }
    },
    [mediaUrlMap]
  );

  // Preload media for all products
  useEffect(() => {
    const allRefs = products.flatMap((p) => [...p.images, ...p.videos]);
    ensureMediaLoaded(allRefs);
  }, [products, ensureMediaLoaded]);

  const resolveMediaUrl = useCallback(
    (ref: MediaRef | undefined): string => {
      if (!ref) return '';
      return mediaUrlMap[ref.id] || ref.fallbackUrl || '';
    },
    [mediaUrlMap]
  );

  const publishedProducts = useMemo(() => products.filter((p) => p.isPublished), [products]);

  const addToCart = useCallback((productId: string, size: string, color: ProductColor, quantity = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === productId && item.size === size && item.color.name === color.name
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
        return updated;
      }
      return [...prev, { productId, size, color, quantity }];
    });
    setIsCartOpen(true);
  }, []);

  const updateCartQuantity = useCallback((productId: string, size: string, colorName: string, quantity: number) => {
    setCart((prev) =>
      quantity <= 0
        ? prev.filter((item) => !(item.productId === productId && item.size === size && item.color.name === colorName))
        : prev.map((item) =>
            item.productId === productId && item.size === size && item.color.name === colorName
              ? { ...item, quantity }
              : item
          )
    );
  }, []);

  const removeFromCart = useCallback((productId: string, size: string, colorName: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size && item.color.name === colorName))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]));
  }, []);

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const loginAdmin = useCallback(async (username: string, password: string): Promise<boolean> => {
    const expectedHash = localStorage.getItem(ADMIN_PASS_HASH_KEY) || DEFAULT_ADMIN_PASS_HASH;
    const enteredHash = await sha256Hex(password);
    if (username.trim() === 'admin' && (enteredHash === expectedHash || (expectedHash === DEFAULT_ADMIN_PASS_HASH && password === 'admin123'))) {
      localStorage.setItem(ADMIN_AUTH_KEY, 'true');
      localStorage.setItem(ADMIN_SESSION_EXP_KEY, String(Date.now() + SESSION_DURATION_MS));
      setIsAdmin(true);
      return true;
    }
    return false;
  }, []);

  const changeAdminPassword = useCallback(async (currentPassword: string, newPassword: string): Promise<boolean> => {
    const expectedHash = localStorage.getItem(ADMIN_PASS_HASH_KEY) || DEFAULT_ADMIN_PASS_HASH;
    const currentHash = await sha256Hex(currentPassword);
    if (currentHash !== expectedHash && !(expectedHash === DEFAULT_ADMIN_PASS_HASH && currentPassword === 'admin123')) {
      return false;
    }
    const nextHash = await sha256Hex(newPassword);
    localStorage.setItem(ADMIN_PASS_HASH_KEY, nextHash);
    return true;
  }, []);

  const logoutAdmin = useCallback(() => {
    localStorage.removeItem(ADMIN_AUTH_KEY);
    localStorage.removeItem(ADMIN_SESSION_EXP_KEY);
    setIsAdmin(false);
  }, []);

  const addProduct = useCallback(
    (input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product => {
      const now = new Date().toISOString();
      const created: Product = {
        ...input,
        id: `ved-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: now,
        updatedAt: now,
      };
      persistProducts([created, ...products]);
      return created;
    },
    [products, persistProducts]
  );

  const updateProduct = useCallback(
    (id: string, updates: Partial<Product>) => {
      const next = products.map((p) =>
        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
      );
      persistProducts(next);
    },
    [products, persistProducts]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      const target = products.find((p) => p.id === id);
      if (target) {
        const mediaIds = [...target.images, ...target.videos].filter((m) => !m.fallbackUrl).map((m) => m.id);
        await Promise.all(mediaIds.map((mid) => deleteMediaById(mid).catch(() => undefined)));
      }
      persistProducts(products.filter((p) => p.id !== id));
      setCart((prev) => prev.filter((c) => c.productId !== id));
      setWishlist((prev) => prev.filter((w) => w !== id));
    },
    [products, persistProducts]
  );

  const togglePublish = useCallback(
    (id: string) => {
      const next = products.map((p) =>
        p.id === id ? { ...p, isPublished: !p.isPublished, updatedAt: new Date().toISOString() } : p
      );
      persistProducts(next);
    },
    [products, persistProducts]
  );

  const updateSettings = useCallback(
    (updates: Partial<StoreSettings>) => {
      persistSettings({ ...settings, ...updates });
    },
    [settings, persistSettings]
  );

  const exportBackup = useCallback(async (): Promise<BackupPayload> => {
    const media = await exportAllMediaAsBase64();
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      products,
      settings,
      media,
    };
  }, [products, settings]);

  const importBackup = useCallback(
    async (payload: BackupPayload) => {
      if (!payload || !Array.isArray(payload.products)) {
        throw new Error('Invalid backup JSON format.');
      }
      await clearAllMedia();
      if (Array.isArray(payload.media) && payload.media.length > 0) {
        await importMediaFromBase64(payload.media);
      }
      setMediaUrlMap({});
      persistProducts(payload.products);
      if (payload.settings) {
        persistSettings({ ...DEFAULT_SETTINGS, ...payload.settings });
      }
    },
    [persistProducts, persistSettings]
  );

  const resetDemoData = useCallback(async () => {
    await clearAllMedia();
    setMediaUrlMap({});
    const samples = getSampleProducts();
    persistProducts(samples);
    persistSettings(DEFAULT_SETTINGS);
  }, [persistProducts, persistSettings]);

  const value: StoreContextValue = {
    theme,
    setTheme,
    products,
    publishedProducts,
    settings,
    cart,
    wishlist,
    isAdmin,
    isCartOpen,
    setIsCartOpen,
    mediaUrlMap,
    resolveMediaUrl,
    ensureMediaLoaded,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
    loginAdmin,
    changeAdminPassword,
    logoutAdmin,
    addProduct,
    updateProduct,
    deleteProduct,
    togglePublish,
    updateSettings,
    exportBackup,
    importBackup,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
