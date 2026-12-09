import { useSyncExternalStore } from 'react';
import {
  sanitizeAndValidateCartState,
  sanitizeUserInput,
  CANONICAL_COUPONS,
  type Product,
  type CartItem,
  type GeoDeliveryLocation,
  type PriceRangeFilter,
  type CatalogSortOption,
} from '../utils/commerce';
import { SEED_PRODUCTS } from '../data/seedData';

export type SortOption = CatalogSortOption;

interface StoreState {
  cart: CartItem[];
  wishlist: number[];
  recentlyViewedIds: number[];
  isCartOpen: boolean;
  couponCode: string | null;
  discountPercent: number;
  selectedCategory: string;
  priceRange: PriceRangeFilter;
  searchQuery: string;
  sortBy: SortOption;
  deliveryLocation: GeoDeliveryLocation | null;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, shade?: string, size?: string, qty?: number) => void;
  updateQty: (slug: string, shade: string, size: string, delta: number) => void;
  removeFromCart: (slug: string, shade: string, size: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string | null, percent: number) => void;
  toggleWishlist: (id: number) => void;
  recordRecentlyViewed: (id: number) => void;
  setCategory: (category: string) => void;
  setPriceRange: (range: PriceRangeFilter) => void;
  setSearchQuery: (q: string) => void;
  setSortBy: (sort: SortOption) => void;
  setDeliveryLocation: (loc: GeoDeliveryLocation | null) => void;
}

const STORAGE_KEY = 'sakshi-mehendi-storage-v1';

function loadPersistedState(): Partial<StoreState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    const validated = sanitizeAndValidateCartState(
      parsed?.cart,
      parsed?.couponCode,
      parsed?.discountPercent,
      SEED_PRODUCTS
    );

    const safeWishlist = Array.isArray(parsed?.wishlist)
      ? parsed.wishlist
          .map((id: unknown) => Number(id))
          .filter((id: number) => Number.isInteger(id) && id >= 1 && id <= 9)
      : [];

    const safeRecentlyViewed = Array.isArray(parsed?.recentlyViewedIds)
      ? parsed.recentlyViewedIds
          .map((id: unknown) => Number(id))
          .filter((id: number) => Number.isInteger(id) && id >= 1 && id <= 9)
          .slice(0, 6)
      : [];

    if (validated.tampered) {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cart: validated.cart,
          wishlist: safeWishlist,
          recentlyViewedIds: safeRecentlyViewed,
          couponCode: validated.couponCode,
          discountPercent: validated.discountPercent,
          deliveryLocation: parsed?.deliveryLocation ?? null,
        })
      );
    }

    return {
      cart: validated.cart,
      wishlist: safeWishlist,
      recentlyViewedIds: safeRecentlyViewed,
      couponCode: validated.couponCode,
      discountPercent: validated.discountPercent,
      deliveryLocation: parsed?.deliveryLocation ?? null,
    };
  } catch {
    return {};
  }
}

function savePersistedState(state: StoreState) {
  if (typeof window === 'undefined') return;
  try {
    const validated = sanitizeAndValidateCartState(
      state.cart,
      state.couponCode,
      state.discountPercent,
      SEED_PRODUCTS
    );
    const toPersist = {
      cart: validated.cart,
      wishlist: state.wishlist,
      recentlyViewedIds: state.recentlyViewedIds,
      couponCode: validated.couponCode,
      discountPercent: validated.discountPercent,
      deliveryLocation: state.deliveryLocation,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
  } catch {
    // ignore storage errors
  }
}

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

const persisted = loadPersistedState();

let state: StoreState = {
  cart: Array.isArray(persisted.cart) ? persisted.cart : [],
  wishlist: Array.isArray(persisted.wishlist) ? persisted.wishlist : [],
  recentlyViewedIds: Array.isArray(persisted.recentlyViewedIds)
    ? persisted.recentlyViewedIds
    : [],
  isCartOpen: false,
  couponCode: persisted.couponCode ?? null,
  discountPercent: typeof persisted.discountPercent === 'number' ? persisted.discountPercent : 0,
  selectedCategory: 'All',
  priceRange: 'all',
  searchQuery: '',
  sortBy: 'popular',
  deliveryLocation: persisted.deliveryLocation ?? null,

  setCartOpen: (open) => {
    // Re-verify localStorage cart integrity whenever cart drawer is opened
    const latest = loadPersistedState();
    state = {
      ...state,
      cart: latest.cart ?? state.cart,
      couponCode: latest.couponCode !== undefined ? latest.couponCode : state.couponCode,
      discountPercent:
        latest.discountPercent !== undefined ? latest.discountPercent : state.discountPercent,
      isCartOpen: open,
    };
    emitChange();
  },

  addToCart: (product, shade, size, qty = 1) => {
    const canonicalProduct =
      SEED_PRODUCTS.find((p) => p.slug === product.slug) || product;
    const selectedShade = sanitizeUserInput(
      shade || canonicalProduct.shades[0] || 'Standard',
      100
    );
    const selectedSize = sanitizeUserInput(
      size || canonicalProduct.sizes[0] || 'Standard',
      60
    );
    const safeQty = Math.min(50, Math.max(1, Math.round(Number(qty) || 1)));

    const existingIndex = state.cart.findIndex(
      (item) =>
        item.product.slug === canonicalProduct.slug &&
        item.selectedShade === selectedShade &&
        item.selectedSize === selectedSize
    );

    let rawCart: CartItem[];
    if (existingIndex > -1) {
      rawCart = [...state.cart];
      rawCart[existingIndex] = {
        ...rawCart[existingIndex],
        product: canonicalProduct,
        quantity: Math.min(50, rawCart[existingIndex].quantity + safeQty),
      };
    } else {
      rawCart = [
        ...state.cart,
        { product: canonicalProduct, quantity: safeQty, selectedShade, selectedSize },
      ];
    }

    const validated = sanitizeAndValidateCartState(
      rawCart,
      state.couponCode,
      state.discountPercent,
      SEED_PRODUCTS
    );

    state = {
      ...state,
      cart: validated.cart,
      couponCode: validated.couponCode,
      discountPercent: validated.discountPercent,
      isCartOpen: true,
    };
    savePersistedState(state);
    emitChange();
  },

  updateQty: (slug, shade, size, delta) => {
    const updatedCart = state.cart
      .map((item) =>
        item.product.slug === slug &&
        item.selectedShade === shade &&
        item.selectedSize === size
          ? { ...item, quantity: Math.min(50, item.quantity + delta) }
          : item
      )
      .filter((item) => item.quantity > 0);

    const validated = sanitizeAndValidateCartState(
      updatedCart,
      state.couponCode,
      state.discountPercent,
      SEED_PRODUCTS
    );

    state = {
      ...state,
      cart: validated.cart,
      couponCode: validated.couponCode,
      discountPercent: validated.discountPercent,
    };
    savePersistedState(state);
    emitChange();
  },

  removeFromCart: (slug, shade, size) => {
    const updatedCart = state.cart.filter(
      (item) =>
        !(
          item.product.slug === slug &&
          item.selectedShade === shade &&
          item.selectedSize === size
        )
    );
    state = { ...state, cart: updatedCart };
    savePersistedState(state);
    emitChange();
  },

  clearCart: () => {
    state = { ...state, cart: [], couponCode: null, discountPercent: 0 };
    savePersistedState(state);
    emitChange();
  },

  applyCoupon: (code, _percent) => {
    const cleanCode = code ? sanitizeUserInput(code, 30).trim().toUpperCase() : null;
    const canonicalDiscount =
      cleanCode && CANONICAL_COUPONS[cleanCode] !== undefined
        ? CANONICAL_COUPONS[cleanCode]
        : 0;
    state = {
      ...state,
      couponCode: canonicalDiscount > 0 ? cleanCode : null,
      discountPercent: canonicalDiscount,
    };
    savePersistedState(state);
    emitChange();
  },

  toggleWishlist: (id) => {
    const exists = state.wishlist.includes(id);
    const updatedWishlist = exists
      ? state.wishlist.filter((w) => w !== id)
      : [...state.wishlist, id];
    state = { ...state, wishlist: updatedWishlist };
    savePersistedState(state);
    emitChange();
  },

  recordRecentlyViewed: (id) => {
    if (typeof id !== 'number' || !Number.isFinite(id)) return;
    const filtered = state.recentlyViewedIds.filter((existing) => existing !== id);
    const updated = [id, ...filtered].slice(0, 6);
    state = { ...state, recentlyViewedIds: updated };
    savePersistedState(state);
    emitChange();
  },

  setCategory: (category) => {
    state = { ...state, selectedCategory: sanitizeUserInput(category, 80) };
    emitChange();
  },

  setSearchQuery: (q) => {
    state = { ...state, searchQuery: sanitizeUserInput(q, 120) };
    emitChange();
  },

  setSortBy: (sort) => {
    state = { ...state, sortBy: sort };
    emitChange();
  },

  setPriceRange: (range) => {
    state = { ...state, priceRange: range };
    emitChange();
  },

  setDeliveryLocation: (loc) => {
    state = { ...state, deliveryLocation: loc };
    savePersistedState(state);
    emitChange();
  },
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      const reconciled = loadPersistedState();
      state = {
        ...state,
        cart: reconciled.cart ?? [],
        couponCode: reconciled.couponCode ?? null,
        discountPercent: reconciled.discountPercent ?? 0,
      };
      emitChange();
    }
  });
}

export function useStore(): StoreState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state
  );
}

