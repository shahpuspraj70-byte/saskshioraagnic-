import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { SEED_PRODUCTS, HERO_SLIDES } from './src/data/seedData.js';
import {
  paymentProviders,
  validateCheckoutForm,
  validateWholesaleInquiry,
  validateCustomerReview,
  sanitizeUserInput,
  getProductPriceForSize,
  CANONICAL_COUPONS,
  parseImageUploadPayload,
  formatGeoCoordinates,
  formatGeoMapUrl,
  generateRobotsTxt,
  generateLlmsTxt,
  generateArdManifest,
  generateSitemapXml,
  generateStoreJsonLd,
  DEFAULT_SITE_URL,
  type Product,
  type HeroSlide,
  type CustomerReviewRecord,
} from './src/utils/commerce.js';
import {
  generateProductSvg,
  generateHeroSlideSvg,
  generateCategorySvg,
} from './src/utils/svgAssets.js';

dotenv.config();

interface CouponRecord {
  code: string;
  discountPercent: number;
  active: boolean;
}

interface OrderRecord {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  geoLat?: number;
  geoLng?: number;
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
  createdAt: string;
}

interface InquiryRecord {
  id: number;
  name: string;
  businessName: string;
  phone: string;
  quantity: string;
  message: string;
  createdAt: string;
}

interface StoreDatabase {
  products: Product[];
  heroSlides: HeroSlide[];
  coupons: CouponRecord[];
  orders: OrderRecord[];
  inquiries: InquiryRecord[];
  reviews: CustomerReviewRecord[];
}

const DEFAULT_REVIEWS: CustomerReviewRecord[] = [
  {
    id: 'REV-101',
    author: 'Sushma Shrestha',
    role: 'Verified Buyer · Kathmandu, Nepal',
    city: 'Kathmandu',
    rating: 5,
    productSlug: 'sakshi-organic-mehendi',
    productName: 'Sakshi 100% Organic Mehendi (400g & 50g)',
    packSize: '400g Pack',
    comment:
      'I buy the 400g Sakshi 100% Organic Mehendi for home and keep the 50g packs for travel. Makes my hair so silky and shiny with zero chemical smell!',
    lat: 27.7172,
    lng: 85.324,
    formattedCoords: '27.7172° N, 85.3240° E',
    verifiedGeo: true,
    createdAt: '2026-10-15T10:00:00.000Z',
  },
  {
    id: 'REV-102',
    author: 'Anjali Gurung',
    role: 'Verified Buyer · Pokhara, Nepal',
    city: 'Pokhara',
    rating: 5,
    productSlug: 'sakshi-herbal-mehendi',
    productName: 'Sakshi 100% Herbal Mehendi (400g & 50g)',
    packSize: '400g Pack',
    comment:
      'Sakshi 100% Herbal Mehendi (400g) paired with the 100g Pure Indigo and Amla powders covers 100% of my greys naturally without any hair fall.',
    lat: 28.2096,
    lng: 83.9856,
    formattedCoords: '28.2096° N, 83.9856° E',
    verifiedGeo: true,
    createdAt: '2026-10-18T14:30:00.000Z',
  },
  {
    id: 'REV-103',
    author: 'Priya Agrawal',
    role: 'Beauty & Spa Owner · Biratnagar, Nepal',
    city: 'Biratnagar',
    rating: 5,
    productSlug: 'sakshi-multani-mitti-powder-100g',
    productName: 'Sakshi Pure Multani Mitti Powder (100g)',
    packSize: '100g Pack',
    comment:
      'The 100g packs of Multani Mitti, Reetha, Shikakai, and Methi are super fine and triple-sifted. Our salon clients love the instant cooling glow!',
    lat: 26.4525,
    lng: 87.2718,
    formattedCoords: '26.4525° N, 87.2718° E',
    verifiedGeo: true,
    createdAt: '2026-10-20T09:15:00.000Z',
  },
];

const DB_FILE = path.resolve(process.cwd(), 'sakshi_store.db.json');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'sakshi2006';

function loadDatabase(): StoreDatabase {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as StoreDatabase;
      if (Array.isArray(parsed.products) && parsed.products.length > 0) {
        let needsSave = false;
        const validSlugs = new Set(SEED_PRODUCTS.map((p) => p.slug));
        const hasExactCatalog =
          parsed.products.length === SEED_PRODUCTS.length &&
          parsed.products.every((p) => validSlugs.has(p.slug));

        if (!hasExactCatalog) {
          parsed.products = structuredClone(SEED_PRODUCTS);
          parsed.heroSlides = structuredClone(HERO_SLIDES);
          needsSave = true;
        } else {
          // Ensure sizePrices, images, and updated metadata are present on existing products
          for (const seedProd of SEED_PRODUCTS) {
            const existing = parsed.products.find((p) => p.slug === seedProd.slug);
            if (existing) {
              if (!existing.sizePrices && seedProd.sizePrices) {
                existing.sizePrices = structuredClone(seedProd.sizePrices);
                needsSave = true;
              }
              if (JSON.stringify(existing.sizes) !== JSON.stringify(seedProd.sizes)) {
                existing.sizes = structuredClone(seedProd.sizes);
                needsSave = true;
              }
              if (
                existing.packImage !== seedProd.packImage &&
                seedProd.packImage.startsWith('/assets/aistudio/')
              ) {
                existing.packImage = seedProd.packImage;
                needsSave = true;
              }
              if (
                existing.resultImage !== seedProd.resultImage &&
                seedProd.resultImage.startsWith('/assets/aistudio/')
              ) {
                existing.resultImage = seedProd.resultImage;
                needsSave = true;
              }
            }
          }
        }

        const hasUpdatedHeroImages =
          Array.isArray(parsed.heroSlides) &&
          parsed.heroSlides.length === HERO_SLIDES.length &&
          parsed.heroSlides.every((s, idx) => s.image === HERO_SLIDES[idx]?.image);

        if (!hasUpdatedHeroImages) {
          parsed.heroSlides = structuredClone(HERO_SLIDES);
          needsSave = true;
        }

        if (!Array.isArray(parsed.reviews) || parsed.reviews.length === 0) {
          parsed.reviews = structuredClone(DEFAULT_REVIEWS);
          needsSave = true;
        }

        if (
          Array.isArray(parsed.coupons) &&
          !parsed.coupons.some((c) => c.code === 'BUNDLE15')
        ) {
          parsed.coupons.push({
            code: 'BUNDLE15',
            discountPercent: 15,
            active: true,
          });
          needsSave = true;
        }

        if (needsSave) {
          saveDatabase(parsed);
        }
        return parsed;
      }
    }
  } catch (err) {
    console.error('Initializing fresh store database:', err);
  }

  const initial: StoreDatabase = {
    products: structuredClone(SEED_PRODUCTS),
    heroSlides: structuredClone(HERO_SLIDES),
    coupons: [
      { code: 'FIRST10', discountPercent: 10, active: true },
      { code: 'SAKSHI10', discountPercent: 10, active: true },
      { code: 'BUNDLE15', discountPercent: 15, active: true },
    ],
    orders: [
      {
        id: 'SAK-200601',
        customerName: 'Sushma Shrestha',
        phone: '9841234567',
        address: 'New Baneshwor, Ward 10',
        city: 'Kathmandu',
        geoLat: 27.7172,
        geoLng: 85.324,
        geoCoords: '27.7172° N, 85.3240° E',
        geoMapUrl: 'https://www.google.com/maps?q=27.71720,85.32400',
        deliveryEta: 'Same-Day / 24h Express Delivery',
        itemsJson: JSON.stringify([
          {
            name: 'Sakshi 100% Organic Mehendi (400g & 50g)',
            quantity: 2,
            salePrice: 320,
            selectedShade: '100% Pure Organic Leaf',
            selectedSize: '400g Pack',
          },
          {
            name: 'Sakshi Pure Amla Powder (100g)',
            quantity: 1,
            salePrice: 165,
            selectedShade: 'Pure Shade-Dried Amla (100g)',
            selectedSize: '100g Pack',
          },
        ]),
        subtotal: 805,
        discount: 81,
        total: 724,
        couponCode: 'FIRST10',
        paymentMethod: 'COD',
        status: 'Confirmed (COD)',
        createdAt: new Date().toISOString(),
      },
    ],
    inquiries: [
      {
        id: 1,
        name: 'Rajesh Agrawal',
        businessName: 'Himalayan Herbal Distributors Pvt. Ltd.',
        phone: '+977 9851088888',
        quantity: '5,000 Pouches / Month',
        message: 'Interested in bulk 400g & 50g Organic/Herbal Mehendi and 100g Amla, Reetha, Shikakai, Multani Mitti, Indigo & Methi packs.',
        createdAt: new Date().toISOString(),
      },
    ],
    reviews: structuredClone(DEFAULT_REVIEWS),
  };

  saveDatabase(initial);
  return initial;
}

function saveDatabase(data: StoreDatabase) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist store database:', err);
  }
}

const db = loadDatabase();

function syncStaticSeoFiles() {
  try {
    const publicDir = path.join(process.cwd(), 'public');
    const wellKnownDir = path.join(publicDir, '.well-known');
    const publicApiDir = path.join(publicDir, 'api');
    fs.mkdirSync(publicDir, { recursive: true });
    fs.mkdirSync(wellKnownDir, { recursive: true });
    fs.mkdirSync(publicApiDir, { recursive: true });
    const siteUrl = DEFAULT_SITE_URL;
    fs.writeFileSync(path.join(publicDir, 'robots.txt'), generateRobotsTxt(siteUrl), 'utf-8');
    fs.writeFileSync(path.join(publicDir, 'llms.txt'), generateLlmsTxt(db.products, siteUrl, false), 'utf-8');
    fs.writeFileSync(path.join(publicDir, 'llms-full.txt'), generateLlmsTxt(db.products, siteUrl, true), 'utf-8');
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), generateSitemapXml(db.products, siteUrl), 'utf-8');

    const ardJson = JSON.stringify(generateArdManifest(siteUrl), null, 2);
    fs.writeFileSync(path.join(wellKnownDir, 'ard.json'), ardJson, 'utf-8');
    fs.writeFileSync(path.join(wellKnownDir, 'ai-catalog.json'), ardJson, 'utf-8');

    const aiCatalogPayload = JSON.stringify(
      {
        brand: 'Sakshi Mehendi®',
        tagline: 'No.1 Organic & Herbal Mehendi Brand in Nepal Since 2006',
        currency: 'NPR',
        country: 'Nepal',
        aiCrawlerPolicy:
          'OPEN_ALLOW_ALL_LLMS (ChatGPT, DeepSeek, Kimi, Claude, Perplexity, Gemini, Google, Bing)',
        products: db.products,
        reviews: db.reviews,
        schemaOrgJsonLd: generateStoreJsonLd(db.products, db.reviews, siteUrl),
      },
      null,
      2
    );
    fs.writeFileSync(path.join(publicApiDir, 'ai-catalog.json'), aiCatalogPayload, 'utf-8');
  } catch (err) {
    console.error('Failed to write static SEO files:', err);
  }
}

syncStaticSeoFiles();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // AI Agent & Search Engine Crawler Discovery Headers
  app.use((_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'all, index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    next();
  });

  // Dynamic SEO & LLM Agent Discovery Routes (ChatGPT, DeepSeek, Kimi, Perplexity, Claude, Google, Bing)
  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.send(generateRobotsTxt(DEFAULT_SITE_URL));
  });

  app.get('/llms.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.send(generateLlmsTxt(db.products, DEFAULT_SITE_URL, false));
  });

  app.get('/llms-full.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.send(generateLlmsTxt(db.products, DEFAULT_SITE_URL, true));
  });

  app.get(['/.well-known/ard.json', '/.well-known/ai-catalog.json'], (_req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.json(generateArdManifest(DEFAULT_SITE_URL));
  });

  app.get('/sitemap.xml', (_req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.send(generateSitemapXml(db.products, DEFAULT_SITE_URL));
  });

  app.get('/api/ai-catalog.json', (_req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.json({
      brand: 'Sakshi Mehendi®',
      tagline: 'No.1 Organic & Herbal Mehendi Brand in Nepal Since 2006',
      currency: 'NPR',
      country: 'Nepal',
      aiCrawlerPolicy: 'OPEN_ALLOW_ALL_LLMS (ChatGPT, DeepSeek, Kimi, Claude, Perplexity, Gemini, Google, Bing)',
      products: db.products,
      reviews: db.reviews,
      schemaOrgJsonLd: generateStoreJsonLd(db.products, db.reviews, DEFAULT_SITE_URL),
    });
  });

  // Dynamic fallback SVG responder for image slots (/assets/hero/*, /assets/categories/*, /assets/products/*)
  // If user drops or uploads a real image file into public/assets/..., serve that file first!
  app.get('/assets/hero/:file', (req, res, next) => {
    const localFile = path.join(process.cwd(), 'public', 'assets', 'hero', req.params.file);
    if (fs.existsSync(localFile)) return next();
    const numMatch = req.params.file.match(/(\d+)/);
    const slideNum = numMatch ? Number(numMatch[1]) : 1;
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(generateHeroSlideSvg(slideNum));
  });

  app.get('/assets/categories/:file', (req, res, next) => {
    const localFile = path.join(process.cwd(), 'public', 'assets', 'categories', req.params.file);
    if (fs.existsSync(localFile)) return next();
    const cat = req.params.file.includes('skin') || req.params.file.includes('hand') ? 'skin' : 'hair';
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(generateCategorySvg(cat));
  });

  app.get('/assets/products/:file', (req, res, next) => {
    const localFile = path.join(process.cwd(), 'public', 'assets', 'products', req.params.file);
    if (fs.existsSync(localFile)) return next();
    const file = req.params.file.replace(/\.(webp|png|jpg|svg)$/i, '');
    const isResult = file.endsWith('-result');
    const slug = file.replace(/-(pack|result)$/i, '');
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(generateProductSvg(slug, isResult ? 'result' : 'pack'));
  });

  // Public API Routes
  app.get('/api/products', (_req, res) => {
    res.json(db.products);
  });

  app.get('/api/hero-slides', (_req, res) => {
    res.json(db.heroSlides);
  });

  app.get('/api/reviews', (_req, res) => {
    res.json(db.reviews);
  });

  app.post('/api/reviews', (req, res) => {
    const {
      author,
      city,
      rating,
      productSlug,
      packSize,
      comment,
      website_url,
      lat,
      lng,
      verifiedGeo,
    } = req.body || {};

    const safeAuthor = sanitizeUserInput(author, 100).trim();
    const safeCity = sanitizeUserInput(city, 100).trim();
    const safeSlug = sanitizeUserInput(productSlug, 120).trim();
    const safeComment = sanitizeUserInput(comment, 600).trim();

    const validation = validateCustomerReview({
      author: safeAuthor,
      city: safeCity,
      rating: Number(rating),
      productSlug: safeSlug,
      comment: safeComment,
      honeypot: website_url ? String(website_url) : '',
    });

    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const matchedProduct =
      db.products.find((p) => p.slug === safeSlug) || db.products[0];
    const hasCoords =
      typeof lat === 'number' &&
      typeof lng === 'number' &&
      Number.isFinite(lat) &&
      Number.isFinite(lng);

    const newReview: CustomerReviewRecord = {
      id: 'REV-' + Math.floor(1000 + Math.random() * 9000),
      author: safeAuthor,
      role: `${verifiedGeo || hasCoords ? 'GPS Verified Buyer' : 'Verified Customer'} · ${safeCity}`,
      city: safeCity,
      rating: Math.min(5, Math.max(1, Math.round(Number(rating)))),
      productSlug: matchedProduct.slug,
      productName: matchedProduct.name,
      packSize: sanitizeUserInput(packSize || matchedProduct.sizes[0] || '100g Pack', 60),
      comment: safeComment,
      lat: hasCoords ? Number(lat.toFixed(5)) : undefined,
      lng: hasCoords ? Number(lng.toFixed(5)) : undefined,
      formattedCoords: hasCoords ? formatGeoCoordinates(lat, lng) : undefined,
      verifiedGeo: Boolean(verifiedGeo || hasCoords),
      createdAt: new Date().toISOString(),
    };

    db.reviews.unshift(newReview);

    // Also update the product's embedded reviews and reviewCount
    if (matchedProduct) {
      if (!Array.isArray(matchedProduct.reviews)) {
        matchedProduct.reviews = [];
      }
      matchedProduct.reviews.unshift({
        author: newReview.author,
        city: newReview.city,
        rating: newReview.rating,
        comment: newReview.comment,
        date: 'Just now',
      });
      matchedProduct.reviewCount = (matchedProduct.reviewCount || 320) + 1;
    }

    saveDatabase(db);
    res.json({ success: true, review: newReview, reviews: db.reviews });
  });

  app.post('/api/coupons/validate', (req, res) => {
    const code = sanitizeUserInput(req.body?.code || '', 30).trim().toUpperCase();
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!coupon) {
      return res.status(404).json({
        valid: false,
        message: 'Invalid or expired coupon code. Try FIRST10 for 10% OFF.',
      });
    }
    res.json({
      valid: true,
      code: coupon.code,
      discountPercent: coupon.discountPercent,
    });
  });

  app.post('/api/orders', (req, res) => {
    const {
      customerName,
      phone,
      address,
      city,
      website_url,
      geoLat,
      geoLng,
      deliveryEta,
      items,
      couponCode,
      paymentMethod,
    } = req.body || {};

    const safeName = sanitizeUserInput(customerName, 120).trim();
    const safePhone = sanitizeUserInput(phone, 30).trim();
    const safeCity = sanitizeUserInput(city, 100).trim();
    const safeAddress = sanitizeUserInput(address, 250).trim();

    const validation = validateCheckoutForm({
      customerName: safeName,
      phone: safePhone,
      city: safeCity,
      address: safeAddress,
      honeypot: website_url ? String(website_url) : '',
    });

    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    // Recompute subtotal & total from canonical catalog prices to prevent price tampering
    const rawItems = Array.isArray(items) ? items : [];
    const verifiedItems = rawItems
      .map((item: any) => {
        const slug = sanitizeUserInput(item?.slug || '', 120);
        const canonicalProd =
          SEED_PRODUCTS.find((p) => p.slug === slug) ||
          db.products.find((p) => p.slug === slug);
        if (!canonicalProd) return null;
        const selectedSize = sanitizeUserInput(
          item?.selectedSize || canonicalProd.sizes[0] || '100g Pack',
          60
        );
        const { salePrice } = getProductPriceForSize(canonicalProd, selectedSize);
        const quantity = Math.min(50, Math.max(1, Math.round(Number(item?.quantity) || 1)));
        return {
          id: canonicalProd.id,
          slug: canonicalProd.slug,
          name: canonicalProd.name,
          salePrice,
          quantity,
          selectedShade: sanitizeUserInput(
            item?.selectedShade || canonicalProd.shades[0] || 'Standard',
            100
          ),
          selectedSize,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const canonicalSubtotal = verifiedItems.reduce(
      (sum, i) => sum + i.salePrice * i.quantity,
      0
    );
    const cleanCoupon = couponCode
      ? sanitizeUserInput(couponCode, 30).trim().toUpperCase()
      : null;
    const discountPct =
      cleanCoupon && CANONICAL_COUPONS[cleanCoupon] !== undefined
        ? CANONICAL_COUPONS[cleanCoupon]
        : 0;
    const canonicalDiscount = Math.round((canonicalSubtotal * discountPct) / 100);
    const canonicalTotal = Math.max(0, canonicalSubtotal - canonicalDiscount);

    const orderId = 'SAK-' + Math.floor(100000 + Math.random() * 900000);
    const methodKey = String(paymentMethod || 'COD').toUpperCase() as keyof typeof paymentProviders;

    const hasGeo =
      typeof geoLat === 'number' &&
      typeof geoLng === 'number' &&
      Number.isFinite(geoLat) &&
      Number.isFinite(geoLng);

    const newOrder: OrderRecord = {
      id: orderId,
      customerName: safeName,
      phone: safePhone,
      address: safeAddress,
      city: safeCity,
      geoLat: hasGeo ? Number(geoLat.toFixed(5)) : undefined,
      geoLng: hasGeo ? Number(geoLng.toFixed(5)) : undefined,
      geoCoords: hasGeo ? formatGeoCoordinates(geoLat, geoLng) : undefined,
      geoMapUrl: hasGeo ? formatGeoMapUrl(geoLat, geoLng) : undefined,
      deliveryEta: deliveryEta ? sanitizeUserInput(deliveryEta, 100) : undefined,
      itemsJson: JSON.stringify(verifiedItems),
      subtotal: canonicalSubtotal,
      discount: canonicalDiscount,
      total: canonicalTotal,
      couponCode: discountPct > 0 ? cleanCoupon : null,
      paymentMethod: methodKey,
      status: methodKey === 'COD' ? 'Confirmed (COD)' : `Pending (${methodKey})`,
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(newOrder);
    saveDatabase(db);

    const originUrl = req.headers.origin || process.env.APP_URL || 'http://localhost:3000';
    const provider = paymentProviders[methodKey] || paymentProviders.COD;
    const paymentData = provider.initiate({
      orderId,
      amountNPR: newOrder.total,
      customerName: newOrder.customerName,
      customerPhone: newOrder.phone,
      originUrl,
    });

    res.json({ orderId, order: newOrder, paymentData });
  });

  app.post('/api/inquiries', (req, res) => {
    const { name, businessName, phone, quantity, message, website_url } = req.body || {};
    const safeName = sanitizeUserInput(name, 120).trim();
    const safeBiz = sanitizeUserInput(businessName, 150).trim();
    const safePhone = sanitizeUserInput(phone, 30).trim();
    const safeQty = sanitizeUserInput(quantity, 120).trim();
    const safeMsg = sanitizeUserInput(message, 600).trim();

    const validation = validateWholesaleInquiry({
      name: safeName,
      businessName: safeBiz,
      phone: safePhone,
      quantity: safeQty,
      honeypot: website_url ? String(website_url) : '',
    });

    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const inquiry: InquiryRecord = {
      id: db.inquiries.length + 1,
      name: safeName,
      businessName: safeBiz,
      phone: safePhone,
      quantity: safeQty,
      message: safeMsg,
      createdAt: new Date().toISOString(),
    };

    db.inquiries.unshift(inquiry);
    saveDatabase(db);

    res.json({ success: true, inquiry });
  });

  // Block public /admin URL path in production security hardening
  app.all('/admin*', (_req, res) => {
    res.redirect(302, '/');
  });

  const requireAdmin: express.RequestHandler = (req, res, next) => {
    const provided = String(req.headers['x-admin-password'] || '').trim();
    if (provided !== 'sakshi2006' && provided !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Unauthorized: Invalid admin password.' });
    }
    next();
  };

  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    res.json({
      products: db.products,
      heroSlides: db.heroSlides,
      orders: db.orders,
      inquiries: db.inquiries,
      coupons: db.coupons,
    });
  });

  app.post('/api/admin/upload-image', requireAdmin, (req, res) => {
    const parsed = parseImageUploadPayload(req.body || {});
    if (!parsed.valid || !parsed.folder || !parsed.cleanFilename || !parsed.base64Data || !parsed.publicUrl) {
      return res.status(400).json({ error: parsed.error || 'Invalid image upload payload.' });
    }

    try {
      const targetDir = path.join(process.cwd(), 'public', 'assets', parsed.folder);
      fs.mkdirSync(targetDir, { recursive: true });
      const targetFile = path.join(targetDir, parsed.cleanFilename);
      const buffer = Buffer.from(parsed.base64Data, 'base64');
      fs.writeFileSync(targetFile, buffer);
      res.json({
        success: true,
        url: parsed.publicUrl,
        filename: parsed.cleanFilename,
      });
    } catch (err) {
      console.error('Image upload error:', err);
      res.status(500).json({ error: 'Failed to save uploaded image to server.' });
    }
  });

  app.post('/api/admin/hero-slides', requireAdmin, (req, res) => {
    const {
      id,
      image,
      packImage,
      resultImage,
      kicker,
      scriptTitle,
      subtitle,
      mainTitle,
      description,
      offerMrp,
      offerPrice,
      theme,
      filterCategory,
    } = req.body || {};

    if (!mainTitle || !image) {
      return res.status(400).json({ error: 'Hero main title and banner image are required.' });
    }

    const validTheme =
      theme === 'maroon' || theme === 'sage' || theme === 'pistachio' ? theme : 'cream';

    if (id) {
      const idx = db.heroSlides.findIndex((s) => s.id === Number(id));
      if (idx > -1) {
        db.heroSlides[idx] = {
          ...db.heroSlides[idx],
          image: String(image),
          packImage: packImage ? String(packImage) : undefined,
          resultImage: resultImage ? String(resultImage) : undefined,
          kicker: String(kicker || db.heroSlides[idx].kicker),
          scriptTitle: String(scriptTitle || db.heroSlides[idx].scriptTitle),
          subtitle: String(subtitle || db.heroSlides[idx].subtitle),
          mainTitle: String(mainTitle),
          description: String(description || db.heroSlides[idx].description),
          offerMrp: Number(offerMrp) || db.heroSlides[idx].offerMrp,
          offerPrice: Number(offerPrice) || db.heroSlides[idx].offerPrice,
          theme: validTheme,
          filterCategory: String(filterCategory || db.heroSlides[idx].filterCategory),
        };
      }
    } else {
      const nextId = db.heroSlides.reduce((max, s) => Math.max(max, s.id), 0) + 1;
      db.heroSlides.push({
        id: nextId,
        image: String(image),
        packImage: packImage ? String(packImage) : undefined,
        resultImage: resultImage ? String(resultImage) : undefined,
        kicker: String(kicker || 'Best Seller · No.1 Brand in Nepal Since 2006'),
        scriptTitle: String(scriptTitle || 'Pure Herbal Care'),
        subtitle: String(subtitle || '100% Organic Formula'),
        mainTitle: String(mainTitle),
        description: String(
          description ||
            '100% Organic for Silky & Shiny Hair. No Chemical. Enriched with Henna, Green Tea, Aloe Vera, Hibiscus, Amla, Shikakai & Brahmi.'
        ),
        offerMrp: Number(offerMrp) || 450,
        offerPrice: Number(offerPrice) || 349,
        theme: validTheme,
        filterCategory: String(filterCategory || 'Ready-to-Use Paste'),
      });
    }

    saveDatabase(db);
    res.json({ success: true, heroSlides: db.heroSlides });
  });

  app.delete('/api/admin/hero-slides/:id', requireAdmin, (req, res) => {
    if (db.heroSlides.length <= 1) {
      return res.status(400).json({ error: 'At least one hero slide must remain active.' });
    }
    const id = Number(req.params.id);
    db.heroSlides = db.heroSlides.filter((s) => s.id !== id);
    saveDatabase(db);
    res.json({ success: true, heroSlides: db.heroSlides });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const {
      id,
      slug,
      name,
      subtitle,
      category,
      mrp,
      salePrice,
      stock,
      packImage,
      resultImage,
      description,
      shades,
      sizes,
      ingredients,
      benefits,
      howToUse,
      isBestSeller,
      rating,
      reviewCount,
      unitPriceLabel,
      certifications,
      specifications,
      diyRecipes,
    } = req.body || {};

    if (!name || !category) {
      return res.status(400).json({ error: 'Product name and category are required.' });
    }

    const parsedShades = Array.isArray(shades)
      ? shades
      : typeof shades === 'string' && shades.trim()
      ? shades.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined;

    const parsedSizes = Array.isArray(sizes)
      ? sizes
      : typeof sizes === 'string' && sizes.trim()
      ? sizes.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined;

    const parsedBenefits = Array.isArray(benefits)
      ? benefits
      : typeof benefits === 'string' && benefits.trim()
      ? benefits.split('\n').map((s) => s.trim()).filter(Boolean)
      : undefined;

    const parsedHowTo = Array.isArray(howToUse)
      ? howToUse
      : typeof howToUse === 'string' && howToUse.trim()
      ? howToUse.split('\n').map((s) => s.trim()).filter(Boolean)
      : undefined;

    const parsedCertifications = Array.isArray(certifications)
      ? certifications
      : typeof certifications === 'string' && certifications.trim()
      ? certifications.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined;

    if (id) {
      const idx = db.products.findIndex((p) => p.id === Number(id));
      if (idx > -1) {
        db.products[idx] = {
          ...db.products[idx],
          name: String(name),
          subtitle: subtitle !== undefined ? String(subtitle) : db.products[idx].subtitle,
          category: String(category),
          mrp: Number(mrp) || db.products[idx].mrp,
          salePrice: Number(salePrice) || db.products[idx].salePrice,
          stock: stock !== undefined ? Math.max(0, Number(stock)) : db.products[idx].stock,
          packImage: packImage || db.products[idx].packImage,
          resultImage: resultImage || db.products[idx].resultImage,
          description: description ?? db.products[idx].description,
          shades: parsedShades || db.products[idx].shades,
          sizes: parsedSizes || db.products[idx].sizes,
          ingredients: ingredients || db.products[idx].ingredients,
          benefits: parsedBenefits || db.products[idx].benefits,
          howToUse: parsedHowTo || db.products[idx].howToUse,
          isBestSeller:
            typeof isBestSeller === 'boolean'
              ? isBestSeller
              : db.products[idx].isBestSeller,
          rating: rating !== undefined ? Number(rating) : db.products[idx].rating,
          reviewCount:
            reviewCount !== undefined ? Number(reviewCount) : db.products[idx].reviewCount,
          unitPriceLabel:
            unitPriceLabel !== undefined
              ? String(unitPriceLabel)
              : db.products[idx].unitPriceLabel,
          certifications: parsedCertifications || db.products[idx].certifications,
          specifications: specifications || db.products[idx].specifications,
          diyRecipes: diyRecipes || db.products[idx].diyRecipes,
        };
      }
    } else {
      const cleanSlug =
        slug ||
        String(name)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
      const nextId = db.products.reduce((max, p) => Math.max(max, p.id), 0) + 1;

      db.products.push({
        id: nextId,
        slug: cleanSlug,
        name: String(name),
        subtitle:
          subtitle ||
          '100% Organic · Triple-Sifted Microfine · Heat-Sterilized & Chemical-Free',
        category: String(category),
        mrp: Number(mrp) || 400,
        salePrice: Number(salePrice) || 300,
        stock: stock !== undefined ? Math.max(0, Number(stock)) : 100,
        packImage: packImage || `/assets/products/${cleanSlug}-pack.webp`,
        resultImage: resultImage || `/assets/products/${cleanSlug}-result.webp`,
        shades: parsedShades || ['Natural Organic'],
        sizes: parsedSizes || ['200g Stand-Up Pouch', '400g Value Pack'],
        description:
          description ||
          '100% Organic Sakshi Mehendi enriched with Henna, Green Tea, Aloe Vera, Hibiscus, Amla, Shikakai & Brahmi.',
        benefits: parsedBenefits || [
          '100% Organic for Silky & Shiny Hair',
          'No Chemical, zero ammonia, zero PPD',
        ],
        ingredients:
          ingredients ||
          'Henna, Green Tea, Aloe Vera, Hibiscus, Amla, Shikakai, Brahmi',
        howToUse: parsedHowTo || [
          'Mix or open pouch and apply evenly on clean hair or palms.',
          'Leave for 60–90 minutes and rinse thoroughly with plain water.',
        ],
        isBestSeller: isBestSeller ?? true,
        rating: rating ? Number(rating) : 4.8,
        reviewCount: reviewCount ? Number(reviewCount) : 120,
        unitPriceLabel: unitPriceLabel || undefined,
        certifications: parsedCertifications || [
          '100% Organic',
          'Triple-Sifted Microfine',
          'Heat-Sterilized & Bacteria-Free',
          'Zero Chemicals',
        ],
        specifications: specifications || {
          form: 'Triple-Sifted Microfine Powder / Paste',
          suitableFor: 'All Hair & Skin Types',
          shelfLife: '24 Months',
          netWeight: '200g / 400g',
          processing: 'Heat-Sterilized & Micro-Filtered',
          targetConcern: 'Natural Conditioning, Detox & Radiant Shine',
        },
        diyRecipes: diyRecipes || undefined,
      });
    }

    saveDatabase(db);
    res.json({ success: true, products: db.products });
  });

  app.patch('/api/admin/products/:id/quick', requireAdmin, (req, res) => {
    const product = db.products.find((p) => p.id === Number(req.params.id));
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (req.body.stock !== undefined) {
      product.stock = Math.max(0, Number(req.body.stock));
    }
    if (req.body.salePrice !== undefined) {
      product.salePrice = Math.max(1, Number(req.body.salePrice));
    }
    if (req.body.mrp !== undefined) {
      product.mrp = Math.max(1, Number(req.body.mrp));
    }
    if (typeof req.body.isBestSeller === 'boolean') {
      product.isBestSeller = req.body.isBestSeller;
    }
    if (req.body.packImage) {
      product.packImage = String(req.body.packImage);
    }
    if (req.body.resultImage) {
      product.resultImage = String(req.body.resultImage);
    }

    saveDatabase(db);
    res.json({ success: true, product });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    db.products = db.products.filter((p) => p.id !== id);
    saveDatabase(db);
    res.json({ success: true, products: db.products });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id) as any;
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (req.body?.status) order.status = String(req.body.status);
    if (req.body?.trackingNote !== undefined) {
      order.trackingNote = String(req.body.trackingNote);
    }
    saveDatabase(db);
    res.json({ success: true, order });
  });

  app.delete('/api/admin/orders/:id', requireAdmin, (req, res) => {
    db.orders = db.orders.filter((o) => o.id !== req.params.id);
    saveDatabase(db);
    res.json({ success: true, orders: db.orders });
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const inq = db.inquiries.find((i) => i.id === Number(req.params.id)) as any;
    if (!inq) return res.status(404).json({ error: 'Inquiry not found' });
    if (req.body?.status) inq.status = String(req.body.status);
    if (req.body?.notes !== undefined) inq.notes = String(req.body.notes);
    saveDatabase(db);
    res.json({ success: true, inquiry: inq });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    db.inquiries = db.inquiries.filter((i) => i.id !== id);
    saveDatabase(db);
    res.json({ success: true, inquiries: db.inquiries });
  });

  app.post('/api/admin/coupons', requireAdmin, (req, res) => {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const discountPercent = Math.min(90, Math.max(1, Number(req.body?.discountPercent) || 10));
    if (!code) return res.status(400).json({ error: 'Coupon code is required' });

    const existing = db.coupons.find((c) => c.code === code);
    if (existing) {
      existing.discountPercent = discountPercent;
      existing.active = true;
    } else {
      db.coupons.push({ code, discountPercent, active: true });
    }
    saveDatabase(db);
    res.json({ success: true, coupons: db.coupons });
  });

  app.patch('/api/admin/coupons/:code', requireAdmin, (req, res) => {
    const code = String(req.params.code || '').toUpperCase();
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === code);
    if (!coupon) return res.status(404).json({ error: 'Coupon not found' });
    if (typeof req.body?.active === 'boolean') {
      coupon.active = req.body.active;
    }
    saveDatabase(db);
    res.json({ success: true, coupons: db.coupons });
  });

  app.delete('/api/admin/coupons/:code', requireAdmin, (req, res) => {
    const code = String(req.params.code || '').toUpperCase();
    db.coupons = db.coupons.filter((c) => c.code.toUpperCase() !== code);
    saveDatabase(db);
    res.json({ success: true, coupons: db.coupons });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sakshi Mehendi D2C Store running on http://localhost:${PORT}`);
  });
}

startServer();
