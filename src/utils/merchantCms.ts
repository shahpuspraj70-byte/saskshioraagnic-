import { SEED_PRODUCTS, HERO_SLIDES } from '../data/seedData';
import {
  sanitizeUserInput,
  type Product,
  type HeroSlide,
  type AdminOrderRecord,
  type AdminInquiryRecord,
  type AdminCouponRecord,
  type CustomerReviewRecord,
} from './commerce';
import { upgradeToWebpUrl } from './imageOptimization';

export const MERCHANT_CMS_STORAGE_KEY = 'sakshi-merchant-cms-v1';
export const DEFAULT_ADMIN_PASSCODE = 'sakshi2006';

export interface MerchantCmsState {
  products: Product[];
  heroSlides: HeroSlide[];
  orders: AdminOrderRecord[];
  inquiries: AdminInquiryRecord[];
  coupons: AdminCouponRecord[];
  reviews: CustomerReviewRecord[];
}

export const DEFAULT_CMS_COUPONS: AdminCouponRecord[] = [
  { code: 'FIRST10', discountPercent: 10, active: true },
  { code: 'SAKSHI10', discountPercent: 10, active: true },
  { code: 'BUNDLE15', discountPercent: 15, active: true },
];

export const DEFAULT_CMS_ORDERS: AdminOrderRecord[] = [
  {
    id: 'SAK-849201',
    customerName: 'Aarav Sharma',
    phone: '+977-9841234567',
    address: 'Baneshwor, Ward 10',
    city: 'Kathmandu',
    itemsJson: JSON.stringify([
      {
        id: 1,
        slug: 'sakshi-organic-mehendi',
        name: 'Sakshi 100% Organic Mehendi',
        salePrice: 320,
        quantity: 2,
        selectedShade: '100% Pure Organic Leaf',
        selectedSize: '400g Pack',
      },
      {
        id: 3,
        slug: 'sakshi-amla-powder-100g',
        name: 'Sakshi Pure Amla Powder (100g)',
        salePrice: 165,
        quantity: 1,
        selectedShade: 'Pure Sun-Dried Amla',
        selectedSize: '100g Pack',
      },
    ]),
    subtotal: 805,
    discount: 81,
    total: 724,
    couponCode: 'FIRST10',
    paymentMethod: 'COD',
    status: 'Confirmed (COD)',
    createdAt: '2026-10-29T08:15:00.000Z',
  },
  {
    id: 'SAK-849202',
    customerName: 'Prakriti Karki',
    phone: '+977-9808112233',
    address: 'Lakeside Road, Street 6',
    city: 'Pokhara',
    itemsJson: JSON.stringify([
      {
        id: 2,
        slug: 'sakshi-herbal-mehendi',
        name: 'Sakshi 100% Herbal Mehendi',
        salePrice: 350,
        quantity: 1,
        selectedShade: '9-Herb Enriched Blend',
        selectedSize: '400g Pack',
      },
      {
        id: 6,
        slug: 'sakshi-multani-mitti-powder-100g',
        name: 'Sakshi Pure Multani Mitti Powder (100g)',
        salePrice: 145,
        quantity: 2,
        selectedShade: 'Pure Fuller’s Earth Clay',
        selectedSize: '100g Pack',
      },
    ]),
    subtotal: 640,
    discount: 0,
    total: 640,
    couponCode: null,
    paymentMethod: 'ESEWA',
    status: 'Delivered',
    createdAt: '2026-10-28T11:40:00.000Z',
  },
];

export const DEFAULT_CMS_INQUIRIES: AdminInquiryRecord[] = [
  {
    id: 1,
    name: 'Ramesh Thapa',
    businessName: 'Himalayan Herbal Mart & Salon Supply',
    phone: '+977-9851099887',
    quantity: '500 Packs (400g Organic & Herbal Mehendi)',
    message: 'Looking for wholesale distributor rates in Kathmandu & Pokhara.',
    status: 'New',
    createdAt: '2026-10-27T09:30:00.000Z',
  },
];

export const DEFAULT_CMS_REVIEWS: CustomerReviewRecord[] = [
  {
    id: 'REV-101',
    author: 'Sushma Shrestha',
    role: 'Verified Buyer • Kathmandu',
    city: 'Kathmandu',
    rating: 5,
    productSlug: 'sakshi-organic-mehendi',
    productName: 'Sakshi 100% Organic Mehendi (400g & 50g)',
    packSize: '400g Pack',
    comment:
      'I buy the 400g Sakshi 100% Organic Mehendi for home and keep the 50g packs for travel. Makes my hair so silky and shiny with zero chemical smell!',
    verifiedGeo: true,
    createdAt: '2026-10-15T10:00:00.000Z',
  },
  {
    id: 'REV-102',
    author: 'Anjali Gurung',
    role: 'Verified Buyer • Pokhara',
    city: 'Pokhara',
    rating: 5,
    productSlug: 'sakshi-herbal-mehendi',
    productName: 'Sakshi 100% Herbal Mehendi (400g & 50g)',
    packSize: '400g Pack',
    comment:
      'Sakshi 100% Herbal Mehendi (400g) paired with the 100g Pure Indigo and Amla powders covers 100% of my greys naturally without any hair fall.',
    verifiedGeo: true,
    createdAt: '2026-10-18T14:30:00.000Z',
  },
  {
    id: 'REV-103',
    author: 'Priya Agrawal',
    role: 'Verified Salon Partner • Biratnagar',
    city: 'Biratnagar',
    rating: 5,
    productSlug: 'sakshi-multani-mitti-powder-100g',
    productName: 'Sakshi Pure Multani Mitti Powder (100g)',
    packSize: '100g Pack',
    comment:
      'The 100g packs of Multani Mitti, Reetha, Shikakai, and Methi are super fine and triple-sifted. Our salon clients love the instant cooling glow!',
    verifiedGeo: true,
    createdAt: '2026-10-20T09:15:00.000Z',
  },
];

export function createInitialCmsState(): MerchantCmsState {
  return {
    products: structuredClone(SEED_PRODUCTS),
    heroSlides: structuredClone(HERO_SLIDES),
    orders: structuredClone(DEFAULT_CMS_ORDERS),
    inquiries: structuredClone(DEFAULT_CMS_INQUIRIES),
    coupons: structuredClone(DEFAULT_CMS_COUPONS),
    reviews: structuredClone(DEFAULT_CMS_REVIEWS),
  };
}

export function loadLocalCmsState(): MerchantCmsState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialCmsState();
  }
  try {
    const raw = window.localStorage.getItem(MERCHANT_CMS_STORAGE_KEY);
    if (!raw) return createInitialCmsState();
    const parsed = JSON.parse(raw) as Partial<MerchantCmsState>;
    return {
      products:
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? parsed.products.map((p) => ({
              ...p,
              packImage: upgradeToWebpUrl(p.packImage),
              resultImage: upgradeToWebpUrl(p.resultImage),
            }))
          : structuredClone(SEED_PRODUCTS),
      heroSlides:
        Array.isArray(parsed.heroSlides) && parsed.heroSlides.length > 0
          ? parsed.heroSlides.map((s) => ({
              ...s,
              image: upgradeToWebpUrl(s.image),
              packImage: s.packImage ? upgradeToWebpUrl(s.packImage) : s.packImage,
              resultImage: s.resultImage ? upgradeToWebpUrl(s.resultImage) : s.resultImage,
            }))
          : structuredClone(HERO_SLIDES),
      orders: Array.isArray(parsed.orders)
        ? parsed.orders
        : structuredClone(DEFAULT_CMS_ORDERS),
      inquiries: Array.isArray(parsed.inquiries)
        ? parsed.inquiries
        : structuredClone(DEFAULT_CMS_INQUIRIES),
      coupons:
        Array.isArray(parsed.coupons) && parsed.coupons.length > 0
          ? parsed.coupons
          : structuredClone(DEFAULT_CMS_COUPONS),
      reviews:
        Array.isArray(parsed.reviews) && parsed.reviews.length > 0
          ? parsed.reviews
          : structuredClone(DEFAULT_CMS_REVIEWS),
    };
  } catch {
    return createInitialCmsState();
  }
}

export function saveLocalCmsState(state: MerchantCmsState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(MERCHANT_CMS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetLocalCmsState(): MerchantCmsState {
  const initial = createInitialCmsState();
  saveLocalCmsState(initial);
  return initial;
}

export function verifyAdminPassword(inputPassword: string): boolean {
  return String(inputPassword || '').trim() === DEFAULT_ADMIN_PASSCODE;
}

export function isSecretAdminTriggerQuery(query: string): boolean {
  const normalized = String(query || '').trim().toLowerCase();
  return normalized === 'sakshi-admin' || normalized === 'sakshi2006';
}

export async function safeJsonFetch<T = any>(
  url: string,
  options?: RequestInit
): Promise<{ ok: boolean; status: number; data: T | null; isJsonApi: boolean }> {
  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, status: res.status, data: null, isJsonApi: false };
    }
    const data = (await res.json()) as T;
    return { ok: res.ok, status: res.status, data, isJsonApi: true };
  } catch {
    return { ok: false, status: 0, data: null, isJsonApi: false };
  }
}

export function recordOrderInLocalCms(order: AdminOrderRecord): MerchantCmsState {
  const state = loadLocalCmsState();
  const exists = state.orders.some((o) => o.id === order.id);
  if (!exists) {
    state.orders.unshift(order);
    saveLocalCmsState(state);
  }
  return state;
}

export function recordInquiryInLocalCms(
  inquiry: Omit<AdminInquiryRecord, 'id' | 'createdAt'>
): MerchantCmsState {
  const state = loadLocalCmsState();
  const nextId =
    state.inquiries.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  const newInquiry: AdminInquiryRecord = {
    id: nextId,
    name: sanitizeUserInput(inquiry.name, 120),
    businessName: sanitizeUserInput(inquiry.businessName, 150),
    phone: sanitizeUserInput(inquiry.phone, 30),
    quantity: sanitizeUserInput(inquiry.quantity, 120),
    message: sanitizeUserInput(inquiry.message, 600),
    status: inquiry.status || 'New',
    notes: inquiry.notes,
    createdAt: new Date().toISOString(),
  };
  state.inquiries.unshift(newInquiry);
  saveLocalCmsState(state);
  return state;
}

export function recordReviewInLocalCms(
  review: CustomerReviewRecord
): MerchantCmsState {
  const state = loadLocalCmsState();
  state.reviews.unshift(review);
  saveLocalCmsState(state);
  return state;
}
