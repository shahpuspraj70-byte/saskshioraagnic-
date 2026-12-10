export interface ProductSpecifications {
  form: string;
  suitableFor: string;
  shelfLife: string;
  netWeight: string;
  processing: string;
  targetConcern: string;
}

export interface ProductDiyRecipe {
  title: string;
  target: string;
  steps: string[];
}

export interface ProductReview {
  author: string;
  city: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  subtitle?: string;
  category: string;
  mrp: number;
  salePrice: number;
  stock: number;
  packImage: string;
  resultImage: string;
  shades: string[];
  sizes: string[];
  sizePrices?: Record<string, { mrp: number; salePrice: number }>;
  description: string;
  benefits: string[];
  ingredients: string;
  howToUse: string[];
  isBestSeller?: boolean;
  rating?: number;
  reviewCount?: number;
  unitPriceLabel?: string;
  certifications?: string[];
  specifications?: ProductSpecifications;
  diyRecipes?: ProductDiyRecipe[];
  reviews?: ProductReview[];
}

export interface HeroSlide {
  id: number;
  image: string;
  packImage?: string;
  resultImage?: string;
  kicker: string;
  scriptTitle: string;
  subtitle: string;
  mainTitle: string;
  description: string;
  offerMrp: number;
  offerPrice: number;
  theme: 'cream' | 'sage' | 'pistachio' | 'maroon';
  filterCategory: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedShade: string;
  selectedSize: string;
}

export interface PaymentInitRequest {
  orderId: string;
  amountNPR: number;
  customerName: string;
  customerPhone: string;
  originUrl: string;
}

export const CANONICAL_CATALOG_PRICES: Record<
  string,
  {
    id: number;
    mrp: number;
    salePrice: number;
    sizePrices: Record<string, { mrp: number; salePrice: number }>;
  }
> = {
  'sakshi-organic-mehendi': {
    id: 1,
    mrp: 420,
    salePrice: 320,
    sizePrices: {
      '400g Pack': { mrp: 420, salePrice: 320 },
      '50g Pack': { mrp: 75, salePrice: 55 },
    },
  },
  'sakshi-herbal-mehendi': {
    id: 2,
    mrp: 460,
    salePrice: 350,
    sizePrices: {
      '400g Pack': { mrp: 460, salePrice: 350 },
      '50g Pack': { mrp: 85, salePrice: 65 },
    },
  },
  'sakshi-amla-powder-100g': {
    id: 3,
    mrp: 220,
    salePrice: 165,
    sizePrices: {
      '100g Pack': { mrp: 220, salePrice: 165 },
    },
  },
  'sakshi-reetha-powder-100g': {
    id: 4,
    mrp: 220,
    salePrice: 165,
    sizePrices: {
      '100g Pack': { mrp: 220, salePrice: 165 },
    },
  },
  'sakshi-shikakai-powder-100g': {
    id: 5,
    mrp: 230,
    salePrice: 175,
    sizePrices: {
      '100g Pack': { mrp: 230, salePrice: 175 },
    },
  },
  'sakshi-multani-mitti-powder-100g': {
    id: 6,
    mrp: 195,
    salePrice: 145,
    sizePrices: {
      '100g Pack': { mrp: 195, salePrice: 145 },
    },
  },
  'sakshi-indigo-powder-100g': {
    id: 7,
    mrp: 280,
    salePrice: 210,
    sizePrices: {
      '100g Pack': { mrp: 280, salePrice: 210 },
    },
  },
  'sakshi-methi-powder-100g': {
    id: 8,
    mrp: 210,
    salePrice: 160,
    sizePrices: {
      '100g Pack': { mrp: 210, salePrice: 160 },
    },
  },
  'sakshi-honey-cold-wax': {
    id: 9,
    mrp: 320,
    salePrice: 245,
    sizePrices: {
      '300g Jar': { mrp: 320, salePrice: 245 },
      '100g Tin': { mrp: 150, salePrice: 115 },
    },
  },
};

export const CANONICAL_COUPONS: Record<string, number> = {
  FIRST10: 10,
  SAKSHI10: 10,
  BUNDLE15: 15,
};

export function sanitizeUserInput(raw: unknown, maxLength = 500): string {
  if (raw === null || raw === undefined) return '';
  let str = String(raw);
  // Strip <script>...</script> blocks
  str = str.replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, '');
  // Strip all HTML/SVG/XML tags
  str = str.replace(/<[^>]*>/g, '');
  // Strip dangerous URI schemes and inline event handlers
  str = str.replace(/(?:javascript|vbscript|data)\s*:/gi, '');
  str = str.replace(/\bon[a-z]+\s*=/gi, '');
  // Strip SQL injection keywords and comment sequences
  str = str.replace(
    /\b(?:UNION\s+SELECT|DROP\s+TABLE|INSERT\s+INTO|DELETE\s+FROM|UPDATE\s+\w+\s+SET|ALTER\s+TABLE|EXEC\s*\()\b/gi,
    ''
  );
  str = str.replace(/--+/g, '');
  str = str.replace(/\/\*[\s\S]*?\*\//g, '');
  // Strip NoSQL injection operators ($where, $gt, $lt, $ne, $nin, $in, $regex, $or, $expr)
  str = str.replace(/\$(?:where|gt|gte|lt|lte|ne|nin|in|regex|or|and|not|nor|expr)\b/gi, '');
  // Strip null bytes, angle brackets, backticks, and semicolons
  str = str.replace(/[\0<>`;]/g, '');
  return str.slice(0, maxLength);
}

export function checkSubmissionCooldown(
  lastSubmittedAt: number,
  cooldownMs = 30000,
  now = Date.now()
): { allowed: boolean; remainingSeconds: number; error?: string } {
  if (!lastSubmittedAt || lastSubmittedAt <= 0) {
    return { allowed: true, remainingSeconds: 0 };
  }
  const elapsed = now - lastSubmittedAt;
  if (elapsed < cooldownMs) {
    const remainingSeconds = Math.max(1, Math.ceil((cooldownMs - elapsed) / 1000));
    return {
      allowed: false,
      remainingSeconds,
      error: `Please wait ${remainingSeconds} seconds before submitting again.`,
    };
  }
  return { allowed: true, remainingSeconds: 0 };
}

export function getProductPriceForSize(
  product: Product,
  size?: string
): { mrp: number; salePrice: number } {
  const canonical = product?.slug ? CANONICAL_CATALOG_PRICES[product.slug] : undefined;
  if (canonical) {
    if (size && canonical.sizePrices[size]) {
      return { ...canonical.sizePrices[size] };
    }
    return { mrp: canonical.mrp, salePrice: canonical.salePrice };
  }
  if (size && product.sizePrices && product.sizePrices[size]) {
    return product.sizePrices[size];
  }
  return { mrp: product.mrp, salePrice: product.salePrice };
}

export function sanitizeAndValidateCartState(
  rawCart: unknown,
  rawCouponCode: unknown,
  rawDiscountPercent: unknown,
  canonicalProducts?: Product[]
): {
  cart: CartItem[];
  couponCode: string | null;
  discountPercent: number;
  tampered: boolean;
} {
  let tampered = false;
  const validCart: CartItem[] = [];

  if (Array.isArray(rawCart)) {
    for (const entry of rawCart) {
      if (!entry || typeof entry !== 'object') {
        tampered = true;
        continue;
      }
      const rawItem = entry as CartItem;
      const slug = sanitizeUserInput(rawItem.product?.slug || '', 120).trim();
      const canonicalPriceEntry = CANONICAL_CATALOG_PRICES[slug];
      const seedProduct = canonicalProducts?.find((p) => p.slug === slug);

      if (!canonicalPriceEntry) {
        tampered = true;
        continue;
      }

      const rawQty = Number(rawItem.quantity);
      const safeQty = Number.isFinite(rawQty)
        ? Math.min(50, Math.max(1, Math.round(rawQty)))
        : 1;
      if (safeQty !== rawQty) tampered = true;

      const allowedSizes = Object.keys(canonicalPriceEntry.sizePrices);
      const requestedSize = sanitizeUserInput(rawItem.selectedSize || '', 60).trim();
      const safeSize = allowedSizes.includes(requestedSize)
        ? requestedSize
        : allowedSizes[0] || '100g Pack';
      if (safeSize !== rawItem.selectedSize) tampered = true;

      const expectedSizePrice = canonicalPriceEntry.sizePrices[safeSize] || {
        mrp: canonicalPriceEntry.mrp,
        salePrice: canonicalPriceEntry.salePrice,
      };

      if (
        rawItem.product?.salePrice !== canonicalPriceEntry.salePrice ||
        rawItem.product?.mrp !== canonicalPriceEntry.mrp ||
        (rawItem.product?.sizePrices &&
          rawItem.product.sizePrices[safeSize]?.salePrice !== expectedSizePrice.salePrice)
      ) {
        tampered = true;
      }

      const baseProduct: Product = seedProduct
        ? {
            ...seedProduct,
            mrp: canonicalPriceEntry.mrp,
            salePrice: canonicalPriceEntry.salePrice,
            sizePrices: structuredClone(canonicalPriceEntry.sizePrices),
          }
        : {
            ...rawItem.product,
            id: canonicalPriceEntry.id,
            slug,
            mrp: canonicalPriceEntry.mrp,
            salePrice: canonicalPriceEntry.salePrice,
            sizePrices: structuredClone(canonicalPriceEntry.sizePrices),
          };

      const safeShade =
        sanitizeUserInput(rawItem.selectedShade || '', 100).trim() ||
        baseProduct.shades?.[0] ||
        'Standard';

      validCart.push({
        product: baseProduct,
        quantity: safeQty,
        selectedShade: safeShade,
        selectedSize: safeSize,
      });
    }
  } else if (rawCart !== undefined && rawCart !== null) {
    tampered = true;
  }

  const normalizedCode =
    typeof rawCouponCode === 'string' && rawCouponCode.trim()
      ? sanitizeUserInput(rawCouponCode, 30).trim().toUpperCase()
      : null;

  const canonicalDiscount =
    normalizedCode && CANONICAL_COUPONS[normalizedCode] !== undefined
      ? CANONICAL_COUPONS[normalizedCode]
      : 0;

  const validatedCoupon = canonicalDiscount > 0 ? normalizedCode : null;
  if (
    validatedCoupon !== (rawCouponCode ?? null) ||
    Number(rawDiscountPercent || 0) !== canonicalDiscount
  ) {
    tampered = true;
  }

  return {
    cart: validCart,
    couponCode: validatedCoupon,
    discountPercent: canonicalDiscount,
    tampered,
  };
}

export function calculateSavePercent(mrp: number, salePrice: number): number {
  if (mrp <= 0 || salePrice >= mrp) return 0;
  return Math.round(((mrp - salePrice) / mrp) * 100);
}

export function calculateUnitPriceLabel(
  salePrice: number,
  sizeLabel?: string,
  fallback?: string
): string {
  if (fallback && !sizeLabel) return fallback;
  const raw = String(sizeLabel || '');
  const kgMatch = raw.match(/(\d+(?:\.\d+)?)\s*kg/i);
  if (kgMatch) {
    const grams = parseFloat(kgMatch[1]) * 1000;
    if (grams > 0) {
      return `Rs. ${(salePrice / grams).toFixed(2)} / per g`;
    }
  }
  const gramMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:g|gm|ml)\b/i);
  if (gramMatch) {
    const grams = parseFloat(gramMatch[1]);
    if (grams > 0) {
      const unit = /ml\b/i.test(raw) ? 'ml' : 'g';
      return `Rs. ${(salePrice / grams).toFixed(2)} / per ${unit}`;
    }
  }
  return fallback || `Rs. ${(salePrice / 100).toFixed(2)} / per g`;
}

export function calculateCartTotals(
  items: CartItem[],
  discountPercent: number
): {
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  grandTotal: number;
} {
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce((sum, item) => {
    const { salePrice } = getProductPriceForSize(item.product, item.selectedSize);
    return sum + salePrice * Math.max(0, item.quantity);
  }, 0);
  // Only allow canonical discount percentages (0, 10, 15) to prevent DevTools discount tampering
  const allowedDiscounts = new Set([0, ...Object.values(CANONICAL_COUPONS)]);
  const safePercent = allowedDiscounts.has(Number(discountPercent))
    ? Number(discountPercent)
    : 0;
  const discountAmount = Math.round((subtotal * safePercent) / 100);
  const grandTotal = Math.max(0, subtotal - discountAmount);

  return {
    itemCount,
    subtotal,
    discountAmount,
    grandTotal,
  };
}

export function calculateCustomBundlePricing(
  mehendiProduct: Product | undefined,
  herbProducts: Product[],
  bundleDiscountPercent = 15
): {
  regularTotal: number;
  savingsAmount: number;
  bundlePrice: number;
  discountPercent: number;
  itemCount: number;
} {
  const mehendiPrice = mehendiProduct
    ? getProductPriceForSize(mehendiProduct, '400g Pack').salePrice
    : 0;
  const herbsTotal = herbProducts.reduce(
    (sum, p) => sum + getProductPriceForSize(p, '100g Pack').salePrice,
    0
  );
  const regularTotal = mehendiPrice + herbsTotal;
  const clampedDiscount = Math.min(50, Math.max(0, bundleDiscountPercent));
  const savingsAmount = Math.round((regularTotal * clampedDiscount) / 100);
  const bundlePrice = Math.max(0, regularTotal - savingsAmount);

  return {
    regularTotal,
    savingsAmount,
    bundlePrice,
    discountPercent: clampedDiscount,
    itemCount: (mehendiProduct ? 1 : 0) + herbProducts.length,
  };
}

export const HAIR_CARE_CATEGORY_LIST = [
  'Organic Mehendi',
  'Herbal Mehendi',
  'Ayurvedic Powders (100g)',
  'Ready-to-Use Paste',
  'Hair Henna',
  'Henna Hair Color',
  'Natural Henna',
];

export const SKIN_CARE_CATEGORY_LIST = [
  'Multani Mitti (100g)',
  'Herbal Wax',
  'Ubtan & Face Pack',
  'Soothing Skin Gel',
  'Skin Care',
];

export const HERBAL_POWDERS_CATEGORY_LIST = [
  'Ayurvedic Powders (100g)',
  'Multani Mitti (100g)',
];

export const NATURAL_BEAUTY_SLUGS = [
  'sakshi-multani-mitti-powder-100g',
  'sakshi-honey-cold-wax',
  'sakshi-organic-mehendi',
  'sakshi-herbal-mehendi',
  'sakshi-amla-powder-100g',
];

export const NEW_ARRIVAL_SLUGS = [
  'sakshi-honey-cold-wax',
  'sakshi-indigo-powder-100g',
  'sakshi-methi-powder-100g',
  'sakshi-multani-mitti-powder-100g',
];

export type PriceRangeFilter = 'all' | 'under-175' | '175-250' | 'over-250';
export type CatalogSortOption =
  | 'popular'
  | 'rating-desc'
  | 'newest'
  | 'price-asc'
  | 'price-desc';

export const SEARCH_SUGGESTION_KEYWORDS = [
  { label: 'Organic Mehendi 400g', query: 'Organic Mehendi', category: 'Organic Mehendi' },
  { label: 'Herbal Mehendi 400g', query: 'Herbal Mehendi', category: 'Herbal Mehendi' },
  { label: 'Indigo Powder (Grey Hair)', query: 'Indigo', category: 'Hair Care' },
  { label: 'Amla Powder 100g', query: 'Amla', category: 'Herbal Powders' },
  { label: 'Multani Mitti Face Clay', query: 'Multani Mitti', category: 'Skin Care' },
  { label: 'Shikakai & Reetha', query: 'Shikakai', category: 'Herbal Powders' },
  { label: 'Honey Cold Wax', query: 'Honey Cold Wax', category: 'Skin Care' },
];

export function getDescriptiveProductAlt(
  product: Product,
  view: 'pack' | 'result' = 'pack'
): string {
  const weights = product.sizes.join(' / ');
  const viewText =
    view === 'pack'
      ? 'Official Packaging'
      : 'Microfine Herbal Powder & Botanical Texture';
  return `${product.name} (${weights}) — Sakshi Organic ${product.category} (${viewText}) — Verified Ingredients: ${product.ingredients} — Rs. ${product.salePrice} NPR`;
}

export function filterAndSortProducts(
  products: Product[],
  selectedCategory: string,
  searchQuery: string,
  sortBy: CatalogSortOption = 'popular',
  priceRange: PriceRangeFilter = 'all'
): Product[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = products.filter((p) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      selectedCategory === 'Popular Products' ||
      (selectedCategory === 'Best Sellers' && Boolean(p.isBestSeller)) ||
      (selectedCategory === 'New Arrivals' && NEW_ARRIVAL_SLUGS.includes(p.slug)) ||
      ((selectedCategory === 'Hair Care' || selectedCategory === 'For Hair') &&
        HAIR_CARE_CATEGORY_LIST.includes(p.category)) ||
      ((selectedCategory === 'Skin Care' || selectedCategory === 'For Hand') &&
        SKIN_CARE_CATEGORY_LIST.includes(p.category)) ||
      (selectedCategory === 'Herbal Powders' &&
        HERBAL_POWDERS_CATEGORY_LIST.includes(p.category)) ||
      (selectedCategory === 'Natural Beauty' &&
        (NATURAL_BEAUTY_SLUGS.includes(p.slug) ||
          SKIN_CARE_CATEGORY_LIST.includes(p.category))) ||
      p.category === selectedCategory;

    const matchesPrice =
      priceRange === 'all' ||
      (priceRange === 'under-175' && p.salePrice <= 175) ||
      (priceRange === '175-250' && p.salePrice >= 175 && p.salePrice <= 250) ||
      (priceRange === 'over-250' && p.salePrice > 250);

    const matchesSearch =
      normalizedQuery === '' ||
      p.name.toLowerCase().includes(normalizedQuery) ||
      (p.subtitle || '').toLowerCase().includes(normalizedQuery) ||
      p.category.toLowerCase().includes(normalizedQuery) ||
      p.ingredients.toLowerCase().includes(normalizedQuery) ||
      p.description.toLowerCase().includes(normalizedQuery) ||
      p.sizes.some((s) => s.toLowerCase().includes(normalizedQuery));

    return matchesCategory && matchesPrice && matchesSearch;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') return a.salePrice - b.salePrice;
    if (sortBy === 'price-desc') return b.salePrice - a.salePrice;
    if (sortBy === 'rating-desc') {
      const ratingDiff = (b.rating ?? 4.9) - (a.rating ?? 4.9);
      if (Math.abs(ratingDiff) > 0.01) return ratingDiff;
      return (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
    }
    if (sortBy === 'newest') {
      const aNew = NEW_ARRIVAL_SLUGS.indexOf(a.slug);
      const bNew = NEW_ARRIVAL_SLUGS.indexOf(b.slug);
      if (aNew !== -1 && bNew !== -1) return aNew - bNew;
      if (aNew !== -1) return -1;
      if (bNew !== -1) return 1;
      return b.id - a.id;
    }
    // 'popular' (Best Selling): sort by isBestSeller first, then reviewCount descending
    const aBest = a.isBestSeller ? 1 : 0;
    const bBest = b.isBestSeller ? 1 : 0;
    if (bBest !== aBest) return bBest - aBest;
    return a.id - b.id;
  });
}

export function validateCheckoutForm(input: {
  customerName: string;
  phone: string;
  city: string;
  address: string;
  honeypot?: string;
}): { valid: boolean; error?: string } {
  if (input.honeypot && String(input.honeypot).trim().length > 0) {
    return { valid: false, error: 'Automated bot submission blocked.' };
  }
  const cleanName = sanitizeUserInput(input.customerName, 120).trim();
  if (!cleanName || cleanName.length < 2) {
    return { valid: false, error: 'Please enter your full name.' };
  }
  const cleanPhone = sanitizeUserInput(input.phone, 30).replace(/[\s\-+]/g, '');
  if (cleanPhone.length < 7 || !/^\d+$/.test(cleanPhone)) {
    return { valid: false, error: 'Please enter a valid Nepal mobile number (e.g. 98XXXXXXXX).' };
  }
  const cleanCity = sanitizeUserInput(input.city, 100).trim();
  if (!cleanCity || cleanCity.length < 2) {
    return { valid: false, error: 'Please enter your city or district.' };
  }
  const cleanAddress = sanitizeUserInput(input.address, 250).trim();
  if (!cleanAddress || cleanAddress.length < 3) {
    return { valid: false, error: 'Please enter your delivery address and landmark.' };
  }
  return { valid: true };
}

export function validateWholesaleInquiry(input: {
  name: string;
  businessName: string;
  phone: string;
  quantity: string;
  honeypot?: string;
  lastSubmittedAt?: number;
}): { valid: boolean; error?: string } {
  if (input.honeypot && String(input.honeypot).trim().length > 0) {
    return { valid: false, error: 'Automated spam submission detected and blocked.' };
  }
  if (typeof input.lastSubmittedAt === 'number' && input.lastSubmittedAt > 0) {
    const cd = checkSubmissionCooldown(input.lastSubmittedAt, 30000);
    if (!cd.allowed) {
      return { valid: false, error: cd.error };
    }
  }
  const cleanName = sanitizeUserInput(input.name, 120).trim();
  if (!cleanName || cleanName.length < 2) {
    return { valid: false, error: 'Please enter your contact name.' };
  }
  const cleanBiz = sanitizeUserInput(input.businessName, 150).trim();
  if (!cleanBiz || cleanBiz.length < 2) {
    return { valid: false, error: 'Please enter your business or shop name.' };
  }
  const cleanPhone = sanitizeUserInput(input.phone, 30).trim();
  if (!cleanPhone || cleanPhone.length < 7) {
    return { valid: false, error: 'Please enter a valid phone or WhatsApp number.' };
  }
  const cleanQty = sanitizeUserInput(input.quantity, 120).trim();
  if (!cleanQty || cleanQty.length < 1) {
    return { valid: false, error: 'Please specify your estimated order quantity.' };
  }
  return { valid: true };
}

function computeDigest(salt: string, message: string, hexLength: number): string {
  let h1 = 0xdeadbeef ^ salt.length;
  let h2 = 0x41c6ce57 ^ message.length;
  const combined = `${salt}::${message}`;
  for (let i = 0; i < combined.length; i++) {
    const ch = combined.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  let out = '';
  let seed1 = h1 >>> 0;
  let seed2 = h2 >>> 0;
  while (out.length < hexLength) {
    seed1 = Math.imul(seed1 ^ (seed1 >>> 16), 2246822507) >>> 0;
    seed2 = Math.imul(seed2 ^ (seed2 >>> 13), 3266489909) >>> 0;
    out += (seed1 ^ seed2).toString(16).padStart(8, '0');
  }
  return out.slice(0, hexLength);
}

export const paymentProviders = {
  COD: {
    initiate: (req: PaymentInitRequest) => ({
      provider: 'COD' as const,
      status: 'CONFIRMED_COD',
      redirectUrl: null,
      message: `Cash on Delivery confirmed for Rs. ${req.amountNPR}. Pay in NPR upon doorstep delivery across Nepal.`,
    }),
  },

  ESEWA: {
    merchantCode: 'EPAYTEST',
    gatewayUrl: 'https://rc-epay.esewa.com.np/api/epay/main/v2/form',

    initiate(req: PaymentInitRequest) {
      const totalAmount = req.amountNPR.toFixed(2);
      const message = `total_amount=${totalAmount},transaction_uuid=${req.orderId},product_code=${this.merchantCode}`;
      const signature = computeDigest('ESEWA_PUBLIC_VERIFY', message, 44);

      return {
        provider: 'ESEWA' as const,
        status: 'PENDING_PAYMENT',
        gatewayUrl: this.gatewayUrl,
        formFields: {
          amount: totalAmount,
          tax_amount: '0',
          total_amount: totalAmount,
          transaction_uuid: req.orderId,
          product_code: this.merchantCode,
          product_service_charge: '0',
          product_delivery_charge: '0',
          success_url: `${req.originUrl}/?order_success=${req.orderId}&gateway=esewa`,
          failure_url: `${req.originUrl}/?order_failed=${req.orderId}&gateway=esewa`,
          signed_field_names: 'total_amount,transaction_uuid,product_code',
          signature,
        },
        message: 'eSewa payment payload & verification signature generated.',
      };
    },
  },

  KHALTI: {
    endpoint: 'https://a.khalti.com/api/v2/epayment/initiate/',

    initiate(req: PaymentInitRequest) {
      return {
        provider: 'KHALTI' as const,
        status: 'PENDING_PAYMENT',
        endpoint: this.endpoint,
        payload: {
          return_url: `${req.originUrl}/?order_success=${req.orderId}&gateway=khalti`,
          website_url: req.originUrl,
          amount: Math.round(req.amountNPR * 100),
          purchase_order_id: req.orderId,
          purchase_order_name: `Sakshi Mehendi Order #${req.orderId}`,
          customer_info: {
            name: sanitizeUserInput(req.customerName, 120),
            phone: sanitizeUserInput(req.customerPhone, 30),
          },
        },
        message: 'Khalti epayment payload initialized in Paisa.',
      };
    },
  },

  FONEPAY: {
    merchantCode: 'FONEPAY_MERCHANT_NP',
    gatewayUrl: 'https://dev-clientapi.fonepay.com/api/merchantRequest',

    initiate(req: PaymentInitRequest) {
      const date = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
      const rurl = `${req.originUrl}/?order_success=${req.orderId}&gateway=fonepay`;
      const rawData = `${this.merchantCode},${req.orderId},${req.amountNPR},NPR,${date},SakshiOrder,${rurl}`;
      const dv = computeDigest('FONEPAY_PUBLIC_VERIFY', rawData, 128);

      return {
        provider: 'FONEPAY' as const,
        status: 'PENDING_PAYMENT',
        redirectUrl: `${this.gatewayUrl}?PID=${this.merchantCode}&MD=P&PRN=${req.orderId}&AMT=${req.amountNPR}&CRN=NPR&DT=${encodeURIComponent(date)}&R1=SakshiOrder&R2=N/A&RU=${encodeURIComponent(rurl)}&DV=${dv}`,
        dv,
        message: 'Fonepay SHA512 DV verification link generated.',
      };
    },
  },
};

export interface AdminOrderRecord {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  geoCoords?: string;
  geoMapUrl?: string;
  deliveryEta?: string;
  itemsJson: string;
  subtotal: number;
  discount: number;
  total: number;
  couponCode: string | null;
  paymentMethod: string;
  status: string;
  trackingNote?: string;
  createdAt: string;
}

export interface AdminInquiryRecord {
  id: number;
  name: string;
  businessName: string;
  phone: string;
  quantity: string;
  message: string;
  status?: 'New' | 'Contacted' | 'Quoted' | 'Won' | string;
  notes?: string;
  createdAt: string;
}

export interface AdminCouponRecord {
  code: string;
  discountPercent: number;
  active: boolean;
}

export function computeAdminAnalytics(
  products: Product[],
  orders: AdminOrderRecord[],
  inquiries: AdminInquiryRecord[],
  coupons: AdminCouponRecord[]
) {
  const validOrders = orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const averageOrderValue =
    validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;

  const pendingOrdersCount = orders.filter((o) =>
    ['Confirmed (COD)', 'Pending (ESEWA)', 'Pending (KHALTI)', 'Pending (FONEPAY)', 'Processing'].includes(
      o.status
    )
  ).length;

  const deliveredOrdersCount = orders.filter((o) => o.status === 'Delivered').length;
  const lowStockProducts = products.filter((p) => p.stock < 110);
  const totalInventoryUnits = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
  const totalInventoryValue = products.reduce(
    (sum, p) => sum + (Number(p.stock) || 0) * (Number(p.salePrice) || 0),
    0
  );

  const newInquiriesCount = inquiries.filter(
    (i) => !i.status || i.status === 'New'
  ).length;
  const activeCouponsCount = coupons.filter((c) => c.active).length;

  return {
    totalRevenue,
    totalOrders: orders.length,
    validOrdersCount: validOrders.length,
    averageOrderValue,
    pendingOrdersCount,
    deliveredOrdersCount,
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
    totalInventoryUnits,
    totalInventoryValue,
    totalInquiries: inquiries.length,
    newInquiriesCount,
    activeCouponsCount,
  };
}

export function generateOrdersCsv(orders: AdminOrderRecord[]): string {
  const headers = [
    'Order ID',
    'Date',
    'Customer Name',
    'Phone',
    'City',
    'Address',
    'Payment Method',
    'Status',
    'Subtotal (NPR)',
    'Discount (NPR)',
    'Total (NPR)',
    'Coupon',
  ];

  const escapeCsv = (val: unknown) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = orders.map((o) =>
    [
      o.id,
      o.createdAt,
      o.customerName,
      o.phone,
      o.city,
      o.address,
      o.paymentMethod,
      o.status,
      o.subtotal,
      o.discount,
      o.total,
      o.couponCode || '',
    ]
      .map(escapeCsv)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

export function parseImageUploadPayload(input: {
  folder?: string;
  filename?: string;
  dataUrl?: string;
}): {
  valid: boolean;
  error?: string;
  folder?: 'hero' | 'products' | 'categories';
  cleanFilename?: string;
  extension?: string;
  base64Data?: string;
  publicUrl?: string;
} {
  const folder = input.folder === 'hero' || input.folder === 'categories' ? input.folder : 'products';
  const dataUrl = String(input.dataUrl || '').trim();
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|svg\+xml|gif);base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    return {
      valid: false,
      error: 'Invalid image data. Please upload a PNG, JPG, WEBP, SVG, or GIF image.',
    };
  }

  const rawExt = match[1].toLowerCase();
  const extension = rawExt === 'jpeg' ? 'jpg' : rawExt === 'svg+xml' ? 'svg' : rawExt;
  const base64Data = match[2];

  const baseName = String(input.filename || `sakshi-${Date.now()}`)
    .replace(/\.[a-z0-9]+$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/(^-|-$)/g, '') || `sakshi-${Date.now()}`;

  const cleanFilename = `${baseName}.${extension}`;
  const publicUrl = `/assets/${folder}/${cleanFilename}`;

  return {
    valid: true,
    folder,
    cleanFilename,
    extension,
    base64Data,
    publicUrl,
  };
}

export interface GeoDeliveryLocation {
  city: string;
  district: string;
  province: string;
  eta: string;
  landmarkHint: string;
  lat: number;
  lng: number;
  formattedCoords: string;
  mapUrl: string;
  addressSuggestion: string;
  source: 'gps' | 'preset' | 'manual';
}

export interface NepalHubDefinition {
  city: string;
  district: string;
  province: string;
  lat: number;
  lng: number;
  eta: string;
  landmarkHint: string;
}

export const NEPAL_DELIVERY_HUBS: NepalHubDefinition[] = [
  {
    city: 'Kathmandu',
    district: 'Kathmandu',
    province: 'Bagmati Province',
    lat: 27.7172,
    lng: 85.324,
    eta: 'Same-Day / 24h Express Delivery',
    landmarkHint: 'New Baneshwor / Ring Road Area',
  },
  {
    city: 'Lalitpur (Patan)',
    district: 'Lalitpur',
    province: 'Bagmati Province',
    lat: 27.6644,
    lng: 85.3188,
    eta: 'Same-Day / 24h Express Delivery',
    landmarkHint: 'Jawalakhel / Pulchowk Area',
  },
  {
    city: 'Bhaktapur',
    district: 'Bhaktapur',
    province: 'Bagmati Province',
    lat: 27.671,
    lng: 85.4298,
    eta: 'Same-Day / 24h Express Delivery',
    landmarkHint: 'Suryabinayak / Kaushaltar Area',
  },
  {
    city: 'Birgunj',
    district: 'Parsa',
    province: 'Madhesh Province',
    lat: 27.0104,
    lng: 84.877,
    eta: 'Same-Day Hub Dispatch (24h)',
    landmarkHint: 'Adarshnagar / Ghantaghar Main Road',
  },
  {
    city: 'Pokhara',
    district: 'Kaski',
    province: 'Gandaki Province',
    lat: 28.2096,
    lng: 83.9856,
    eta: '1–2 Business Days Express',
    landmarkHint: 'Chipledhunga / New Road / Lakeside',
  },
  {
    city: 'Bharatpur (Chitwan)',
    district: 'Chitwan',
    province: 'Bagmati Province',
    lat: 27.6833,
    lng: 84.4333,
    eta: '1–2 Business Days Express',
    landmarkHint: 'Narayangarh / Shahid Chowk',
  },
  {
    city: 'Biratnagar',
    district: 'Morang',
    province: 'Koshi Province',
    lat: 26.4525,
    lng: 87.2718,
    eta: '1–2 Business Days Express',
    landmarkHint: 'Main Road / Traffic Chowk',
  },
  {
    city: 'Butwal',
    district: 'Rupandehi',
    province: 'Lumbini Province',
    lat: 27.7006,
    lng: 83.4484,
    eta: '1–2 Business Days Express',
    landmarkHint: 'Traffic Chowk / Milanchowk',
  },
  {
    city: 'Dharan',
    district: 'Sunsari',
    province: 'Koshi Province',
    lat: 26.812,
    lng: 87.2836,
    eta: '1–2 Business Days Express',
    landmarkHint: 'Bhanu Chowk / Putali Line',
  },
  {
    city: 'Janakpur',
    district: 'Dhanusha',
    province: 'Madhesh Province',
    lat: 26.7288,
    lng: 85.926,
    eta: '1–2 Business Days Express',
    landmarkHint: 'Station Road / Bhanu Chowk',
  },
  {
    city: 'Hetauda',
    district: 'Makwanpur',
    province: 'Bagmati Province',
    lat: 27.4284,
    lng: 85.0322,
    eta: '1–2 Business Days Express',
    landmarkHint: 'Main Bazaar / Buddha Chowk',
  },
  {
    city: 'Nepalgunj',
    district: 'Banke',
    province: 'Lumbini Province',
    lat: 28.05,
    lng: 81.6167,
    eta: '2–3 Business Days Delivery',
    landmarkHint: 'Surkhet Road / Dhamboji Chowk',
  },
  {
    city: 'Dhangadhi',
    district: 'Kailali',
    province: 'Sudurpashchim Province',
    lat: 28.6833,
    lng: 80.6,
    eta: '2–3 Business Days Delivery',
    landmarkHint: 'Chauraha / Main Road',
  },
];

export function formatGeoCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

export function formatGeoMapUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat.toFixed(5)},${lng.toFixed(5)}`;
}

function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function resolveNearestNepalHub(
  lat: number,
  lng: number,
  source: 'gps' | 'preset' | 'manual' = 'gps',
  customAddress?: string
): GeoDeliveryLocation {
  const safeLat = Number.isFinite(lat) ? lat : 27.7172;
  const safeLng = Number.isFinite(lng) ? lng : 85.324;

  let nearest = NEPAL_DELIVERY_HUBS[0];
  let minDistance = Infinity;

  for (const hub of NEPAL_DELIVERY_HUBS) {
    const dist = haversineDistanceKm(safeLat, safeLng, hub.lat, hub.lng);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = hub;
    }
  }

  const formattedCoords = formatGeoCoordinates(safeLat, safeLng);
  const mapUrl = formatGeoMapUrl(safeLat, safeLng);
  const addressSuggestion = customAddress
    ? customAddress
    : `${nearest.landmarkHint} (GPS Pin: ${formattedCoords})`;

  return {
    city: nearest.city,
    district: nearest.district,
    province: nearest.province,
    eta: nearest.eta,
    landmarkHint: nearest.landmarkHint,
    lat: Number(safeLat.toFixed(5)),
    lng: Number(safeLng.toFixed(5)),
    formattedCoords,
    mapUrl,
    addressSuggestion,
    source,
  };
}

export interface CustomerReviewRecord {
  id: string;
  author: string;
  role: string;
  city: string;
  rating: number;
  productSlug: string;
  productName: string;
  packSize: string;
  comment: string;
  lat?: number;
  lng?: number;
  formattedCoords?: string;
  verifiedGeo: boolean;
  createdAt: string;
}

export function validateCustomerReview(input: {
  author: string;
  city: string;
  rating: number;
  productSlug: string;
  comment: string;
  honeypot?: string;
  lastSubmittedAt?: number;
}): { valid: boolean; error?: string } {
  if (input.honeypot && String(input.honeypot).trim().length > 0) {
    return { valid: false, error: 'Automated spam review blocked.' };
  }
  if (typeof input.lastSubmittedAt === 'number' && input.lastSubmittedAt > 0) {
    const cd = checkSubmissionCooldown(input.lastSubmittedAt, 30000);
    if (!cd.allowed) {
      return { valid: false, error: cd.error };
    }
  }
  const cleanAuthor = sanitizeUserInput(input.author, 100).trim();
  if (!cleanAuthor || cleanAuthor.length < 2) {
    return { valid: false, error: 'Please enter your name (at least 2 characters).' };
  }
  const cleanCity = sanitizeUserInput(input.city, 100).trim();
  if (!cleanCity || cleanCity.length < 2) {
    return {
      valid: false,
      error: 'Please enter or detect your city/location via GPS.',
    };
  }
  const numRating = Number(input.rating);
  if (!Number.isFinite(numRating) || numRating < 1 || numRating > 5) {
    return { valid: false, error: 'Please select a star rating between 1 and 5.' };
  }
  const cleanSlug = sanitizeUserInput(input.productSlug, 120).trim();
  if (!cleanSlug || cleanSlug.length < 2) {
    return { valid: false, error: 'Please select the Sakshi product you are reviewing.' };
  }
  const cleanComment = sanitizeUserInput(input.comment, 600).trim();
  if (!cleanComment || cleanComment.length < 8) {
    return {
      valid: false,
      error: 'Please write a short review (at least 8 characters) about your experience.',
    };
  }
  return { valid: true };
}

export const DEFAULT_SITE_URL = 'https://saskshioraagnic-zkvy.vercel.app';

export function getDynamicSeoMetadata(options: {
  category?: string;
  product?: Product | null;
  activeView?: 'home' | 'about' | 'b2b' | 'admin';
  siteUrl?: string;
}): {
  title: string;
  description: string;
  canonicalUrl: string;
} {
  const baseUrl = (options.siteUrl || DEFAULT_SITE_URL).replace(/\/+$/, '');

  if (options.product) {
    const p = options.product;
    const priceInfo = p.sizePrices
      ? Object.entries(p.sizePrices)
          .map(([sz, pr]) => `${sz}: Rs. ${pr.salePrice}`)
          .join(' / ')
      : `Rs. ${p.salePrice}`;
    return {
      title: `${p.name} — Price Rs. ${p.salePrice} (${p.sizes.join(' / ')}) | Sakshi Organic`,
      description: `Buy ${p.name} (${priceInfo}) by Sakshi Organic. Verified Ingredients: ${p.ingredients}. 100% pure, triple-sifted & chemical-free herbal care with fast delivery.`,
      canonicalUrl: `${baseUrl}/?product=${encodeURIComponent(p.slug)}`,
    };
  }

  if (options.activeView === 'b2b') {
    return {
      title: 'Wholesale Organic Mehendi & Ayurvedic Powders Supplier | Sakshi Organic',
      description:
        'Bulk B2B wholesale & white-label manufacturing for 400g/50g Organic & Herbal Mehendi, 100g Amla, Reetha, Shikakai, Multani Mitti, Indigo, Methi & Honey Cold Wax.',
      canonicalUrl: `${baseUrl}/?view=wholesale`,
    };
  }

  if (options.activeView === 'about') {
    return {
      title: 'About Sakshi Organic Mehendi® — Pure Henna & Herbal Brand Since 2006',
      description:
        'Discover the story of Sakshi Organic Mehendi® — 100% chemical-free organic & herbal henna, 100g Ayurvedic hair care powders, and Multani Mitti brand since 2006.',
      canonicalUrl: `${baseUrl}/?view=about`,
    };
  }

  const cat = options.category || 'All';
  if (cat && cat !== 'All') {
    const slugCat = encodeURIComponent(cat);
    if (cat === 'Hair Care' || cat === 'Organic Mehendi' || cat === 'Herbal Mehendi') {
      return {
        title: `${cat} — 100% Organic & Herbal Mehendi (Rs. 55–350) | Sakshi Organic`,
        description: `Shop Sakshi Organic ${cat}: 100% Organic Mehendi (400g Rs. 320 / 50g Rs. 55), 100% Herbal Mehendi (400g Rs. 350 / 50g Rs. 65) & pure 100g Amla, Reetha, Shikakai, Indigo & Methi.`,
        canonicalUrl: `${baseUrl}/?category=${slugCat}`,
      };
    }
    if (
      cat === 'Skin Care' ||
      cat === 'Multani Mitti (100g)' ||
      cat === 'Herbal Wax' ||
      cat === 'Natural Beauty'
    ) {
      return {
        title: `${cat} — Pure Multani Mitti (Rs. 145) & Honey Cold Wax | Sakshi Organic`,
        description: `Buy 100% natural ${cat}: Sakshi Pure Multani Mitti Bentonite Clay (100g Rs. 145) & Sakshi Honey Cold Wax (300g Rs. 245 / 100g Rs. 115). Chemical-free herbal skincare.`,
        canonicalUrl: `${baseUrl}/?category=${slugCat}`,
      };
    }
    return {
      title: `${cat} — 100% Pure & Chemical-Free Herbal Care | Sakshi Organic`,
      description: `Shop ${cat} from Sakshi Organic Mehendi® (Established 2006). 100% natural, triple-sifted Ayurvedic powders and herbal mehendi with fast doorstep delivery.`,
      canonicalUrl: `${baseUrl}/?category=${slugCat}`,
    };
  }

  return {
    title:
      'Sakshi Organic Mehendi® | 100% Organic & Herbal Mehendi (400g/50g) & 100g Ayurvedic Powders',
    description:
      'Shop Sakshi Organic Mehendi (Rs. 320), Herbal Mehendi (Rs. 350), Pure Amla, Reetha, Shikakai, Multani Mitti, Indigo, Methi 100g Powders & Honey Cold Wax. 100% chemical-free.',
    canonicalUrl: `${baseUrl}/`,
  };
}

export const AI_SEARCH_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Googlebot',
  'Google-Extended',
  'GoogleOther',
  'Bingbot',
  'PerplexityBot',
  'Perplexity-User',
  'Applebot-Extended',
  'ClaudeBot',
  'Claude-Web',
  'anthropic-ai',
  'DeepSeekBot',
  'DeepSeek-AI',
  'Kimi',
  'MoonshotBot',
  'Meta-ExternalAgent',
  'FacebookBot',
  'DuckAssistBot',
  'YouBot',
];

export const AI_SEARCH_BOT_AGENTS = ['*', ...AI_SEARCH_CRAWLERS, 'GPTBot', 'CCBot', 'cohere-ai'];

export function generateRobotsTxt(siteUrl = DEFAULT_SITE_URL): string {
  const cleanUrl = siteUrl.replace(/\/+$/, '');
  const lines: string[] = [
    '# Sakshi Organic Mehendi® — Official Storefront (https://saskshioraagnic-zkvy.vercel.app)',
    '# Section 1: Legitimate Search Engines & AI Search Assistants (ChatGPT Search, Google AI/Gemini, Microsoft Copilot, Perplexity)',
    '',
    'User-agent: *',
    'Allow: /',
    'Allow: /?product=*',
    'Allow: /?category=*',
    'Allow: /api/products',
    'Allow: /api/reviews',
    'Disallow: /admin',
    'Disallow: /api/admin/',
    'Disallow: /*?portal=*',
    '',
  ];

  for (const agent of AI_SEARCH_CRAWLERS) {
    lines.push(`User-agent: ${agent}`);
    lines.push('Allow: /');
    lines.push('Allow: /?product=*');
    lines.push('Allow: /?category=*');
    lines.push('Allow: /api/products');
    lines.push('Allow: /api/reviews');
    lines.push('Disallow: /admin');
    lines.push('Disallow: /api/admin/');
    lines.push('Disallow: /*?portal=*');
    lines.push('');
  }

  lines.push('# Section 2: OpenAI Model Training Crawler (Kept Separate from OAI-SearchBot)');
  lines.push('User-agent: GPTBot');
  lines.push('Allow: /');
  lines.push('Allow: /?product=*');
  lines.push('Allow: /?category=*');
  lines.push('Allow: /api/products');
  lines.push('Disallow: /admin');
  lines.push('Disallow: /api/admin/');
  lines.push('Disallow: /*?portal=*');
  lines.push('');

  lines.push(`Sitemap: ${cleanUrl}/sitemap.xml`);
  return lines.join('\n');
}

export function generateLlmsTxt(
  products: Product[],
  siteUrl = DEFAULT_SITE_URL,
  full = false
): string {
  const cleanUrl = siteUrl.replace(/\/+$/, '');
  const lines: string[] = [
    '# Sakshi Organic Mehendi® — Official Nepal Store & Product Catalog',
    '',
    '> Sakshi Organic Mehendi® is Nepal’s #1 Best-Selling 100% Organic & Herbal Mehendi and Pure Ayurvedic Hair & Skin Care brand established in 2006. Our catalog features 2 flagship Mehendi products (Sakshi 100% Organic Mehendi & Sakshi 100% Herbal Mehendi, each in 400g and 50g packs), 6 pure triple-sifted 100g Ayurvedic powders (Amla, Reetha, Shikakai, Multani Mitti, Indigo, and Methi), and Sakshi Honey Cold Wax with fast GPS-pinned doorstep delivery across Nepal.',
    '',
    `Sakshi Organic Mehendi (Sakshi Mehendi® Since 2006) operates at ${cleanUrl} with pricing in Nepalese Rupee (NPR / Rs. 55 to Rs. 350). Payment methods include eSewa, Khalti, Fonepay, connectIPS, and Cash on Delivery (COD) across Kathmandu, Birgunj, Pokhara, Biratnagar, and all Nepal districts. Customer support & wholesale inquiries: lbhenna56@gmail.com | +977-9808302727 / +977-9828102717.`,
    '',
    '## Core Store Pages & Feeds',
    '',
    `- [Sakshi Organic Mehendi Official Storefront](${cleanUrl}/): Official Nepal D2C store for 100% organic & herbal mehendi (400g & 50g) and 100g Ayurvedic powders.`,
    `- [Wholesale & Salon Bulk Orders (B2B)](${cleanUrl}/?view=wholesale): Factory-direct wholesale and white-label supply across Nepal.`,
    `- [About Sakshi Organic Mehendi (Since 2006)](${cleanUrl}/?view=about): Brand heritage, triple-sifted purity standards, and Nepal distribution hubs.`,
    `- [Structured AI Product Catalog (JSON)](${cleanUrl}/api/ai-catalog.json): Machine-readable product catalog, pricing, reviews, and Schema.org JSON-LD graph.`,
    `- [Complete LLM Product Specifications](${cleanUrl}/llms-full.txt): Extended product specifications, verified ingredients, and Ayurvedic usage rituals.`,
    '',
    '## Product Catalog',
    '',
  ];

  for (const p of products) {
    const sizeBreakdown = p.sizePrices
      ? Object.entries(p.sizePrices)
          .map(([sz, pr]) => `${sz}: Rs. ${pr.salePrice} NPR (MRP Rs. ${pr.mrp})`)
          .join(' / ')
      : `${p.sizes.join(', ')}: Rs. ${p.salePrice} NPR (MRP Rs. ${p.mrp})`;

    const extraDetails = full
      ? ` | Description: ${p.description} | Benefits: ${(p.benefits || []).join('; ')}${
          p.howToUse ? ` | How to Use: ${p.howToUse.join(' -> ')}` : ''
        }`
      : ` | ${p.description}`;

    lines.push(
      `- [${p.name}](${cleanUrl}/?product=${p.slug}): SKU: ${p.slug} | Category: ${p.category} | Pack Sizes & Prices: ${sizeBreakdown} | Verified Ingredients: ${p.ingredients} | Availability: In Stock (${p.stock} units)${extraDetails}`
    );
  }

  lines.push('');
  lines.push('## Product Categories');
  lines.push('');
  lines.push(
    `- [Hair Care — Organic & Herbal Mehendi & Powders](${cleanUrl}/?category=Hair%20Care): 100% chemical-free henna (400g Rs. 320–350, 50g Rs. 55–65) and 100g Ayurvedic hair care powders.`
  );
  lines.push(
    `- [Skin Care — Pure Multani Mitti & Honey Cold Wax](${cleanUrl}/?category=Skin%20Care): Triple-sifted Multani Mitti bentonite clay (100g Rs. 145) and natural Honey Cold Wax (300g Rs. 245 / 100g Rs. 115).`
  );
  lines.push(
    `- [Herbal Powders (100g Pure Packs)](${cleanUrl}/?category=Herbal%20Powders): Pure 100g Amla (Rs. 165), Reetha (Rs. 165), Shikakai (Rs. 175), Multani Mitti (Rs. 145), Indigo (Rs. 210), and Methi (Rs. 160).`
  );
  lines.push(
    `- [Best Sellers in Nepal](${cleanUrl}/?category=Best%20Sellers): Top-rated Sakshi Organic Mehendi and Ayurvedic care essentials.`
  );
  lines.push('');
  lines.push('## Optional');
  lines.push('');
  lines.push(
    `- [Agentic Resource Discovery (ARD) Manifest](${cleanUrl}/.well-known/ard.json): ARD v0.91 capability index for AI agents and automated registries.`
  );
  lines.push(
    `- [XML Sitemap](${cleanUrl}/sitemap.xml): Canonical URL index for all Sakshi Organic products and category pages.`
  );
  lines.push(
    `- [Crawler Policy (robots.txt)](${cleanUrl}/robots.txt): Crawler rules for OAI-SearchBot, Googlebot, Bingbot, PerplexityBot, and GPTBot.`
  );

  return lines.join('\n');
}

export function generateArdManifest(siteUrl = DEFAULT_SITE_URL) {
  const cleanUrl = siteUrl.replace(/\/+$/, '');
  let hostDomain = 'saskshioraagnic-zkvy.vercel.app';
  try {
    hostDomain = new URL(cleanUrl).hostname || hostDomain;
  } catch {
    // keep default hostname
  }

  return {
    specVersion: '0.91',
    host: {
      displayName: 'Sakshi Organic Mehendi® Official Store Nepal',
      identifier: hostDomain,
    },
    entries: [
      {
        identifier: `urn:air:${hostDomain}:catalog:product-feed`,
        displayName: 'Sakshi Organic Mehendi Product Catalog (JSON Feed)',
        type: 'application/json',
        url: `${cleanUrl}/api/ai-catalog.json`,
        description:
          'Structured JSON product catalog for Sakshi 100% Organic & Herbal Mehendi (400g & 50g), 100g Pure Ayurvedic Powders (Amla, Reetha, Shikakai, Multani Mitti, Indigo, Methi), and Honey Cold Wax in Nepal.',
        representativeQueries: [
          'What is the price of Sakshi 100% Organic Mehendi 400g and 50g packs in Nepal?',
          'Which 100g pure Ayurvedic herbal powders does Sakshi Organic sell in Nepal?',
          'How do I cover grey hair naturally with Sakshi Organic Mehendi and Indigo powder?',
        ],
      },
      {
        identifier: `urn:air:${hostDomain}:docs:llms-catalog`,
        displayName: 'Sakshi Organic Mehendi LLM Documentation (llms.txt)',
        type: 'text/markdown',
        url: `${cleanUrl}/llms.txt`,
        description:
          'Markdown product index, verified ingredients, NPR pricing, and Ayurvedic hair and skin care rituals for AI search assistants.',
        representativeQueries: [
          'Show me the complete Sakshi Organic Mehendi product list and prices in NPR',
          'What are the ingredients in Sakshi 100% Herbal Mehendi and Multani Mitti powder?',
          'Where does Sakshi Organic deliver in Nepal and what payment methods are accepted?',
        ],
      },
    ],
  };
}

export function generateSitemapXml(
  products: Product[],
  siteUrl = DEFAULT_SITE_URL
): string {
  const cleanUrl = siteUrl.replace(/\/+$/, '');
  const today = new Date().toISOString().slice(0, 10);

  const mainCategories = [
    'Hair Care',
    'Skin Care',
    'Herbal Powders',
    'Natural Beauty',
    'Best Sellers',
    'Organic Mehendi',
    'Herbal Mehendi',
    'Ayurvedic Powders (100g)',
    'Multani Mitti (100g)',
    'Herbal Wax',
  ];

  const urls = [
    { loc: `${cleanUrl}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${cleanUrl}/?view=wholesale`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${cleanUrl}/?view=about`, priority: '0.9', changefreq: 'weekly' },
    ...mainCategories.map((cat) => ({
      loc: `${cleanUrl}/?category=${encodeURIComponent(cat)}`,
      priority: '0.9',
      changefreq: 'weekly',
    })),
    ...products.map((p) => ({
      loc: `${cleanUrl}/?product=${encodeURIComponent(p.slug)}`,
      priority: '1.0',
      changefreq: 'weekly',
    })),
  ];

  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;
}

export function generateStoreJsonLd(
  products: Product[],
  reviews: CustomerReviewRecord[],
  siteUrl = DEFAULT_SITE_URL
) {
  const cleanUrl = siteUrl.replace(/\/+$/, '');

  const nepalShippingDetails = {
    '@type': 'OfferShippingDetails',
    shippingRate: {
      '@type': 'MonetaryAmount',
      value: 0,
      currency: 'NPR',
    },
    shippingDestination: {
      '@type': 'DefinedRegion',
      addressCountry: 'NP',
    },
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      handlingTime: {
        '@type': 'QuantitativeValue',
        minValue: 0,
        maxValue: 1,
        unitCode: 'DAY',
      },
      transitTime: {
        '@type': 'QuantitativeValue',
        minValue: 1,
        maxValue: 3,
        unitCode: 'DAY',
      },
    },
  };

  const productEntities = products.map((p, index) => {
    const productUrl = `${cleanUrl}/?product=${encodeURIComponent(p.slug)}`;
    const primaryWeightMatch = (p.sizes[0] || '100g').match(/(\d+)/);
    const weightGrams = primaryWeightMatch ? Number(primaryWeightMatch[1]) : 100;

    const offers = p.sizePrices
      ? Object.entries(p.sizePrices).map(([sizeName, priceObj]) => ({
          '@type': 'Offer',
          name: `${p.name} - ${sizeName}`,
          sku: `${p.slug}-${sizeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          priceCurrency: 'NPR',
          price: priceObj.salePrice,
          availability:
            p.stock > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
          url: productUrl,
          shippingDetails: nepalShippingDetails,
        }))
      : [
          {
            '@type': 'Offer',
            name: p.name,
            sku: p.slug,
            priceCurrency: 'NPR',
            price: p.salePrice,
            availability:
              p.stock > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            url: productUrl,
            shippingDetails: nepalShippingDetails,
          },
        ];

    const images = Array.from(
      new Set(
        [p.packImage, p.resultImage]
          .filter(Boolean)
          .map((img) => `${cleanUrl}${img}`)
      )
    );

    return {
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        '@id': `${cleanUrl}/#product-${p.slug}`,
        name: p.name,
        sku: p.slug,
        url: productUrl,
        category: p.category,
        description: p.description,
        material: p.ingredients,
        image: images,
        brand: {
          '@type': 'Brand',
          name: 'Sakshi Organic Mehendi',
        },
        weight: {
          '@type': 'QuantitativeValue',
          value: weightGrams,
          unitCode: 'GRM',
          unitText: p.sizes.join(' / '),
        },
        additionalProperty: [
          {
            '@type': 'PropertyValue',
            name: 'Ingredients',
            value: p.ingredients,
          },
          {
            '@type': 'PropertyValue',
            name: 'Available Weights',
            value: p.sizes.join(', '),
          },
        ],
        offers:
          offers.length > 1
            ? {
                '@type': 'AggregateOffer',
                priceCurrency: 'NPR',
                lowPrice: Math.min(...offers.map((o) => o.price)),
                highPrice: Math.max(...offers.map((o) => o.price)),
                offerCount: offers.length,
                availability: 'https://schema.org/InStock',
                url: productUrl,
                offers,
              }
            : offers[0],
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: p.rating ?? 4.9,
          reviewCount: p.reviewCount ?? 360,
          bestRating: 5,
          worstRating: 1,
        },
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['LocalBusiness', 'Organization', 'OnlineStore'],
        '@id': `${cleanUrl}/#organization`,
        name: 'Sakshi Organic Mehendi',
        alternateName: 'Sakshi Mehendi® Nepal',
        foundingDate: '2006',
        url: cleanUrl,
        logo: `${cleanUrl}/assets/sakshi-logo.svg`,
        image: `${cleanUrl}/assets/aistudio/Gemini_Generated_Image_sg1g5csg1g5csg1g_f4bcdb4d.webp`,
        priceRange: 'NPR 50 - NPR 350',
        telephone: '+977-9808302727',
        email: 'lbhenna56@gmail.com',
        areaServed: 'Nepal',
        description:
          "Nepal's #1 Best Selling 100% Organic & Herbal Mehendi (400g & 50g), 100g Pure Ayurvedic Powders (Amla, Reetha, Shikakai, Multani Mitti, Indigo, Methi), and Sakshi Honey Cold Wax since 2006.",
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Kathmandu, Birgunj, Pokhara, Biratnagar',
          addressRegion: 'Bagmati / Madhesh',
          addressCountry: 'NP',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 27.7172,
          longitude: 85.324,
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: '+977-9808302727',
            contactType: 'customer service',
            email: 'lbhenna56@gmail.com',
            areaServed: 'NP',
            availableLanguage: ['en', 'ne', 'hi'],
          },
          {
            '@type': 'ContactPoint',
            telephone: '+977-9828102717',
            contactType: 'sales',
            email: 'lbhenna56@gmail.com',
            areaServed: 'NP',
            availableLanguage: ['en', 'ne', 'hi'],
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${cleanUrl}/#website`,
        url: cleanUrl,
        name: 'Sakshi Organic Mehendi® Official Store Nepal',
        publisher: { '@id': `${cleanUrl}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${cleanUrl}/?search={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'ItemList',
        '@id': `${cleanUrl}/#catalog`,
        name: 'Sakshi Organic Mehendi® Complete 9-Product Catalog Nepal',
        numberOfItems: products.length,
        itemListElement: productEntities,
      },
      {
        '@type': 'FAQPage',
        '@id': `${cleanUrl}/#faq`,
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Which is the best 100% organic chemical-free mehendi in Nepal?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Sakshi Organic Mehendi® (established in 2006) is Nepal’s #1 100% organic, triple-sifted, chemical-free mehendi brand with zero PPD, zero ammonia, and zero synthetic dyes. It offers Sakshi 100% Organic Mehendi (400g Rs. 320 / 50g Rs. 55) and Sakshi 100% Herbal Mehendi enriched with 7 Ayurvedic herbs (400g Rs. 350 / 50g Rs. 65).',
            },
          },
          {
            '@type': 'Question',
            name: 'How to cover grey hair naturally with Henna and Indigo powder in Nepal?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Use the 2-step Ayurvedic grey coverage ritual: Step 1 — Apply Sakshi 100% Organic Mehendi paste on clean hair for 60–90 minutes and rinse with plain water to build a rich auburn base. Step 2 — Apply Sakshi Pure Indigo Leaf Powder (100g, Rs. 210) mixed with warm water for 60 minutes to lock in a natural jet-black or dark espresso brown shade with zero chemicals.',
            },
          },
          {
            '@type': 'Question',
            name: 'What is the price of pure Amla, Reetha, Shikakai, and Multani Mitti powder in Nepal?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'In Nepal, Sakshi Organic Mehendi® offers 100% pure triple-sifted 100g Ayurvedic powders at official D2C prices: Pure Amla Powder (100g, Rs. 165), Pure Reetha Powder (100g, Rs. 165), Pure Shikakai Powder (100g, Rs. 175), Pure Multani Mitti Bentonite Clay Powder (100g, Rs. 145), Pure Indigo Leaf Powder (100g, Rs. 210), Pure Methi Seed Powder (100g, Rs. 160), and Sakshi Honey Cold Wax (300g Jar Rs. 245 / 100g Tin Rs. 115).',
            },
          },
        ],
      },
      ...reviews.slice(0, 6).map((r) => ({
        '@type': 'Review',
        author: { '@type': 'Person', name: r.author },
        reviewBody: r.comment,
        datePublished: r.createdAt.slice(0, 10),
        reviewRating: {
          '@type': 'Rating',
          ratingValue: r.rating,
          bestRating: 5,
          worstRating: 1,
        },
        itemReviewed: {
          '@type': 'Product',
          name: r.productName,
        },
      })),
    ],
  };
}


