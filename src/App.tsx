/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  Heart,
  Leaf,
  Sparkles,
  ShieldCheck,
  Award,
  Ban,
  Star,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  ShoppingBag,
  AlertCircle,
  Navigation,
  MessageSquarePlus,
  PackageCheck,
  ArrowRight,
  Clock,
  Droplets,
  Search,
  X,
  Eye,
  Filter,
  History,
} from 'lucide-react';
import { useStore } from './store/useStore';
import { SEED_PRODUCTS, CATEGORIES } from './data/seedData';
import {
  calculateSavePercent,
  calculateUnitPriceLabel,
  getProductPriceForSize,
  filterAndSortProducts,
  validateWholesaleInquiry,
  validateCustomerReview,
  sanitizeUserInput,
  getDynamicSeoMetadata,
  generateStoreJsonLd,
  calculateCustomBundlePricing,
  getDescriptiveProductAlt,
  SEARCH_SUGGESTION_KEYWORDS,
  NEPAL_DELIVERY_HUBS,
  type Product,
  type HeroSlide,
  type CustomerReviewRecord,
  type PriceRangeFilter,
  type CatalogSortOption,
} from './utils/commerce';
import {
  detectBrowserGeolocation,
  selectPresetNepalHub,
} from './utils/geoClient';
import {
  getResponsiveSrcSet,
  getThumbnailWebpUrl,
} from './utils/imageOptimization';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import {
  loadLocalCmsState,
  saveLocalCmsState,
  recordInquiryInLocalCms,
  recordReviewInLocalCms,
  safeJsonFetch,
} from './utils/merchantCms';

const ProductDetailModal = lazy(() =>
  import('./components/ProductDetailModal').then((m) => ({
    default: m.ProductDetailModal,
  }))
);

const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({
    default: m.AdminPanel,
  }))
);

const CartAndCheckout = lazy(() =>
  import('./components/CartAndCheckout').then((m) => ({
    default: m.CartAndCheckout,
  }))
);

const DISCOVERY_CATEGORIES = [
  'All',
  'Best Sellers',
  'Hair Care',
  'Skin Care',
  'Herbal Powders',
  'Natural Beauty',
  'New Arrivals',
  ...CATEGORIES,
];

const PRICE_FILTER_OPTIONS: { id: PriceRangeFilter; label: string }[] = [
  { id: 'all', label: 'All Prices' },
  { id: 'under-175', label: 'Under Rs. 175' },
  { id: '175-250', label: 'Rs. 175 – Rs. 250' },
  { id: 'over-250', label: 'Above Rs. 250' },
];

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => loadLocalCmsState().products);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(() => loadLocalCmsState().heroSlides);
  const [reviews, setReviews] = useState<CustomerReviewRecord[]>(() => loadLocalCmsState().reviews);
  const [activeView, setActiveView] = useState<'home' | 'about' | 'b2b' | 'admin'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cardSelectedSizes, setCardSelectedSizes] = useState<Record<number, string>>({});
  const [footerClickCount, setFooterClickCount] = useState(0);

  // Interactive "Build Your Hair Care Bundle (Save 15%)" State
  const [bundleMehendiSlug, setBundleMehendiSlug] = useState<string>(
    'sakshi-organic-mehendi'
  );
  const [bundleHerbSlugs, setBundleHerbSlugs] = useState<string[]>([
    'sakshi-amla-powder-100g',
    'sakshi-indigo-powder-100g',
  ]);
  const [bundleFeedback, setBundleFeedback] = useState<string | null>(null);

  // Customer Review State
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [revAuthor, setRevAuthor] = useState('');
  const [revCity, setRevCity] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revProductSlug, setRevProductSlug] = useState('sakshi-organic-mehendi');
  const [revPackSize, setRevPackSize] = useState('400g Pack');
  const [revComment, setRevComment] = useState('');
  const [revHoneypot, setRevHoneypot] = useState('');
  const [revLastSubmittedAt, setRevLastSubmittedAt] = useState(0);
  const [revGeoDetecting, setRevGeoDetecting] = useState(false);
  const [revFeedback, setRevFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Wholesale / White-Label Form State (Dedicated B2B View)
  const [b2bName, setB2bName] = useState('');
  const [b2bBusiness, setB2bBusiness] = useState('');
  const [b2bPhone, setB2bPhone] = useState('');
  const [b2bQuantity, setB2bQuantity] = useState('');
  const [b2bMessage, setB2bMessage] = useState('');
  const [b2bHoneypot, setB2bHoneypot] = useState('');
  const [b2bLastSubmittedAt, setB2bLastSubmittedAt] = useState(0);
  const [b2bFeedback, setB2bFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const {
    isCartOpen,
    wishlist,
    recentlyViewedIds,
    selectedCategory,
    searchQuery,
    sortBy,
    priceRange,
    deliveryLocation,
    addToCart,
    toggleWishlist,
    recordRecentlyViewed,
    setCategory,
    setSearchQuery,
    setSortBy,
    setPriceRange,
    setDeliveryLocation,
    applyCoupon,
  } = useStore();

  const [cartActivated, setCartActivated] = useState(false);
  useEffect(() => {
    if (isCartOpen) setCartActivated(true);
  }, [isCartOpen]);

  const handleOpenProduct = (prod: Product | null) => {
    setSelectedProduct(prod);
    if (prod) {
      recordRecentlyViewed(prod.id);
      try {
        window.history.replaceState(null, '', `/?product=${encodeURIComponent(prod.slug)}`);
      } catch {
        // ignore history update error
      }
    } else {
      try {
        window.history.replaceState(null, '', '/');
      } catch {
        // ignore history update error
      }
    }
  };

  useEffect(() => {
    if (
      window.location.pathname.startsWith('/admin') ||
      window.location.hash === '#admin'
    ) {
      window.history.replaceState(null, '', '/');
      setActiveView('home');
      return;
    }

    const params = new URLSearchParams(window.location.search);
    if (
      params.get('portal') === 'sakshi-hq' ||
      window.location.hash === '#sakshi-hq'
    ) {
      window.history.replaceState(null, '', '/');
      setActiveView('admin');
      return;
    }

    const prodSlug = params.get('product');
    if (prodSlug) {
      const cleanSlug = sanitizeUserInput(prodSlug, 120);
      const found = SEED_PRODUCTS.find((p) => p.slug === cleanSlug);
      if (found) {
        setSelectedProduct(found);
        recordRecentlyViewed(found.id);
      }
    }
    const catParam = params.get('category');
    if (catParam) {
      setCategory(sanitizeUserInput(catParam, 80));
    }
    const searchParam = params.get('search');
    if (searchParam) {
      setSearchQuery(sanitizeUserInput(searchParam, 120));
    }
    const viewParam = params.get('view');
    if (viewParam === 'wholesale') {
      setActiveView('b2b');
    } else if (viewParam === 'about') {
      setActiveView('about');
    }
  }, []);

  // Secret keyboard shortcut: Ctrl + Shift + A (or Cmd + Shift + A) opens Admin Console
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setActiveView((prev) => (prev === 'admin' ? 'home' : 'admin'));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const fetchProducts = async () => {
    const localCms = loadLocalCmsState();
    setProducts(localCms.products);
    setHeroSlides(localCms.heroSlides);
    setReviews(localCms.reviews);

    try {
      const [prodRes, heroRes, revRes] = await Promise.all([
        safeJsonFetch<Product[]>('/api/products'),
        safeJsonFetch<HeroSlide[]>('/api/hero-slides'),
        safeJsonFetch<CustomerReviewRecord[]>('/api/reviews'),
      ]);
      let nextProducts = localCms.products;
      let nextHero = localCms.heroSlides;
      let nextReviews = localCms.reviews;
      let apiUpdated = false;

      if (prodRes.isJsonApi && prodRes.ok && Array.isArray(prodRes.data) && prodRes.data.length > 0) {
        nextProducts = prodRes.data;
        setProducts(nextProducts);
        apiUpdated = true;
      }
      if (heroRes.isJsonApi && heroRes.ok && Array.isArray(heroRes.data) && heroRes.data.length > 0) {
        nextHero = heroRes.data;
        setHeroSlides(nextHero);
        apiUpdated = true;
      }
      if (revRes.isJsonApi && revRes.ok && Array.isArray(revRes.data) && revRes.data.length > 0) {
        nextReviews = revRes.data;
        setReviews(nextReviews);
        apiUpdated = true;
      }
      if (apiUpdated) {
        saveLocalCmsState({
          ...localCms,
          products: nextProducts,
          heroSlides: nextHero,
          reviews: nextReviews,
        });
      }
    } catch {
      // Fallback to local CMS state on Vercel static hosting
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchProducts();
    }, 1800);
    return () => window.clearTimeout(timer);
  }, []);

  // Dynamic Nepal #1 SEO Head Manager: Updates document.title, meta description, OG tags & canonical link
  useEffect(() => {
    try {
      const seo = getDynamicSeoMetadata({
        category: selectedCategory,
        product: selectedProduct,
        activeView,
        siteUrl: 'https://saskshioraagnic-zkvy.vercel.app',
      });
      document.title = seo.title;

      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) descMeta.setAttribute('content', seo.description);

      const ogTitleMeta = document.querySelector('meta[property="og:title"]');
      if (ogTitleMeta) ogTitleMeta.setAttribute('content', seo.title);

      const ogDescMeta = document.querySelector('meta[property="og:description"]');
      if (ogDescMeta) ogDescMeta.setAttribute('content', seo.description);

      let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', seo.canonicalUrl);
    } catch {
      // ignore head update errors
    }
  }, [selectedCategory, selectedProduct, activeView]);

  // Keep Schema.org JSON-LD dynamically updated in document head for search engines & AI agents silently
  useEffect(() => {
    try {
      const scriptEl = document.getElementById('sakshi-schema-jsonld');
      if (scriptEl) {
        const jsonLd = generateStoreJsonLd(
          products,
          reviews,
          'https://saskshioraagnic-zkvy.vercel.app'
        );
        scriptEl.textContent = JSON.stringify(jsonLd);
      }
    } catch {
      // ignore head script update errors
    }
  }, [products, reviews]);

  useEffect(() => {
    if (deliveryLocation && !revCity) {
      setRevCity(deliveryLocation.city);
    }
  }, [deliveryLocation]);

  const handleDetectReviewLocation = async () => {
    setRevGeoDetecting(true);
    const res = await detectBrowserGeolocation(revCity || 'Kathmandu');
    setDeliveryLocation(res.location);
    setRevCity(res.location.city);
    setRevGeoDetecting(false);
    setRevFeedback({
      type: 'success',
      text: `City Verified: ${res.location.city}, ${res.location.province}`,
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevFeedback(null);

    const safeAuthor = sanitizeUserInput(revAuthor, 100).trim();
    const safeCity = sanitizeUserInput(revCity, 100).trim();
    const safeComment = sanitizeUserInput(revComment, 600).trim();

    const validation = validateCustomerReview({
      author: safeAuthor,
      city: safeCity,
      rating: revRating,
      productSlug: revProductSlug,
      comment: safeComment,
      honeypot: revHoneypot,
      lastSubmittedAt: revLastSubmittedAt,
    });

    if (!validation.valid) {
      setRevFeedback({
        type: 'error',
        text: validation.error || 'Please complete all review fields.',
      });
      return;
    }

    const now = Date.now();
    setRevLastSubmittedAt(now);

    const chosenProd =
      products.find((p) => p.slug === revProductSlug) || products[0];

    const localRev: CustomerReviewRecord = {
      id: 'REV-' + Math.floor(1000 + Math.random() * 9000),
      author: safeAuthor,
      role: `Verified Buyer • ${safeCity}`,
      city: safeCity,
      rating: revRating,
      productSlug: chosenProd.slug,
      productName: chosenProd.name,
      packSize: revPackSize || chosenProd.sizes[0] || '100g Pack',
      comment: safeComment,
      verifiedGeo: true,
      createdAt: new Date().toISOString(),
    };

    const apiRes = await safeJsonFetch<{
      reviews?: CustomerReviewRecord[];
      review?: CustomerReviewRecord;
      error?: string;
    }>('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author: safeAuthor,
        city: safeCity,
        rating: revRating,
        productSlug: revProductSlug,
        packSize: revPackSize || chosenProd?.sizes[0] || '100g Pack',
        comment: safeComment,
        website_url: revHoneypot,
        verifiedGeo: true,
      }),
    });

    if (apiRes.isJsonApi) {
      if (apiRes.ok) {
        if (Array.isArray(apiRes.data?.reviews)) {
          setReviews(apiRes.data.reviews);
        } else if (apiRes.data?.review) {
          recordReviewInLocalCms(apiRes.data.review);
          setReviews((prev) => [apiRes.data!.review!, ...prev]);
        }
        setRevFeedback({
          type: 'success',
          text: 'Thank you! Your verified customer review is now live.',
        });
        setRevAuthor('');
        setRevComment('');
        fetchProducts();
      } else {
        setRevFeedback({
          type: 'error',
          text: apiRes.data?.error || 'Unable to post review.',
        });
      }
      return;
    }

    const nextState = recordReviewInLocalCms(localRev);
    setReviews(nextState.reviews);
    setRevFeedback({
      type: 'success',
      text: 'Thank you! Your verified customer review is now published.',
    });
    setRevAuthor('');
    setRevComment('');
  };

  const filteredProducts = filterAndSortProducts(
    products,
    selectedCategory,
    searchQuery,
    sortBy,
    priceRange
  );

  // Featured Herbal Powders (6 Pure 100g Triple-Sifted Powders)
  const featuredHerbalPowders = products.filter(
    (p) =>
      p.category === 'Ayurvedic Powders (100g)' ||
      p.category === 'Multani Mitti (100g)'
  );

  // Recently Viewed Products
  const recentlyViewedProducts = recentlyViewedIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  // Bundle Builder Products
  const mehendiOptions = products.filter(
    (p) =>
      p.slug === 'sakshi-organic-mehendi' || p.slug === 'sakshi-herbal-mehendi'
  );
  const herbOptions = featuredHerbalPowders;
  const selectedBundleMehendi =
    mehendiOptions.find((p) => p.slug === bundleMehendiSlug) || mehendiOptions[0];
  const selectedBundleHerbs = bundleHerbSlugs
    .map((slug) => herbOptions.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p));

  const bundlePricing = calculateCustomBundlePricing(
    selectedBundleMehendi,
    selectedBundleHerbs,
    15
  );

  const handleToggleBundleHerb = (slug: string) => {
    setBundleFeedback(null);
    setBundleHerbSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.length > 1 ? prev.filter((s) => s !== slug) : prev;
      }
      if (prev.length >= 2) {
        return [prev[1], slug];
      }
      return [...prev, slug];
    });
  };

  const handleAddBundleToCart = () => {
    if (selectedBundleMehendi) {
      addToCart(
        selectedBundleMehendi,
        selectedBundleMehendi.shades[0],
        '400g Pack',
        1
      );
    }
    for (const herb of selectedBundleHerbs) {
      addToCart(herb, herb.shades[0], '100g Pack', 1);
    }
    applyCoupon('BUNDLE15', 15);
    setBundleFeedback(
      `Added 3-Pack Hair Care Bundle with 15% Bundle Savings (-Rs. ${bundlePricing.savingsAmount})!`
    );
  };

  const handleWholesaleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setB2bFeedback(null);

    const safeName = sanitizeUserInput(b2bName, 120).trim();
    const safeBiz = sanitizeUserInput(b2bBusiness, 150).trim();
    const safePhone = sanitizeUserInput(b2bPhone, 30).trim();
    const safeQty = sanitizeUserInput(b2bQuantity, 120).trim();
    const safeMsg = sanitizeUserInput(b2bMessage, 600).trim();

    const validation = validateWholesaleInquiry({
      name: safeName,
      businessName: safeBiz,
      phone: safePhone,
      quantity: safeQty,
      honeypot: b2bHoneypot,
      lastSubmittedAt: b2bLastSubmittedAt,
    });

    if (!validation.valid) {
      setB2bFeedback({
        type: 'error',
        text: validation.error || 'Please complete all required fields.',
      });
      return;
    }

    setB2bLastSubmittedAt(Date.now());

    recordInquiryInLocalCms({
      name: safeName,
      businessName: safeBiz,
      phone: safePhone,
      quantity: safeQty,
      message: safeMsg,
      status: 'New',
    });

    const apiRes = await safeJsonFetch<{ error?: string }>('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: safeName,
        businessName: safeBiz,
        phone: safePhone,
        quantity: safeQty,
        message: safeMsg,
        website_url: b2bHoneypot,
      }),
    });

    if (apiRes.isJsonApi && !apiRes.ok) {
      setB2bFeedback({
        type: 'error',
        text: apiRes.data?.error || 'Could not submit inquiry.',
      });
      return;
    }

    setB2bFeedback({
      type: 'success',
      text: 'Thank you! Your wholesale / white-label inquiry has been saved. Our Nepal B2B team will contact you shortly.',
    });
    setB2bName('');
    setB2bBusiness('');
    setB2bPhone('');
    setB2bQuantity('');
    setB2bMessage('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1E2418] overflow-x-hidden">
      {/* 1. ANNOUNCEMENT BAR + MOBILE-FIRST HEADER */}
      <Header
        products={products}
        activeView={activeView}
        setActiveView={setActiveView}
        onSelectProduct={handleOpenProduct}
      />

      {/* VIEW ROUTER */}
      {activeView === 'admin' ? (
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-stone-600 flex-1">
              Loading Merchant Operations Console...
            </div>
          }
        >
          <AdminPanel
            onBackToStore={() => setActiveView('home')}
            onProductsUpdated={fetchProducts}
          />
        </Suspense>
      ) : activeView === 'about' ? (
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10 flex-1">
          <div className="bg-[#F7F4EB] p-6 sm:p-12 rounded-2xl border border-stone-200 text-center space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#4E6E28]">
              Since 2006 · No.1 Brand in Nepal · Best Seller
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1E2418]">
              Sakshi Mehendi (Organic &amp; Herbal Mehendi)
            </h1>
            <p className="text-lg text-[#4E6E28] font-semibold">
              “100% Organic for Silky &amp; Shiny Hair. No Chemical.”
            </p>
            <p className="text-stone-700 leading-relaxed max-w-3xl mx-auto text-sm sm:text-base">
              Established in 2006 in Nepal, <strong>Sakshi Mehendi®</strong> is proud to be recognized as the{' '}
              <strong>No.1 Brand in Nepal</strong> for pure, chemical-free hair and skin care. Our signature range features{' '}
              <strong>2 Main Mehendi Products</strong>—<strong>Sakshi 100% Organic Mehendi</strong> and{' '}
              <strong>Sakshi 100% Herbal Mehendi</strong>, each available in <strong>400g</strong> and <strong>50g</strong> packs—alongside our{' '}
              <strong>6 Pure 100g Powders</strong>: <strong>Amla (100g), Reetha (100g), Shikakai (100g), Multani Mitti (100g), Indigo (100g), and Methi (100g)</strong> plus <strong>Sakshi Honey Cold Wax</strong>.
            </p>
            <div className="pt-4">
              <button
                type="button"
                onClick={() => setActiveView('home')}
                className="bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold px-8 py-3 rounded-xl text-sm transition-colors"
              >
                Explore Our Products
              </button>
            </div>
          </div>
        </main>
      ) : activeView === 'b2b' ? (
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 flex-1 w-full">
          <div className="bg-[#F7F4EB] p-6 sm:p-12 rounded-2xl border border-stone-200 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#4E6E28]">
                B2B Custom Packing &amp; Bulk Salon Supply
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-1 text-[#1E2418]">
                Wholesale &amp; White-Label Manufacturing
              </h1>
              <p className="text-sm sm:text-base text-stone-600 mt-2">
                Partner with Nepal’s No.1 Organic Mehendi brand since 2006. Bulk supply for 400g &amp; 50g Organic Mehendi, 400g &amp; 50g Herbal Mehendi, 100g Ayurvedic Powders, and Sakshi Honey Cold Wax.
              </p>
            </div>

            {b2bFeedback && (
              <div
                role="status"
                className={`p-4 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-2 ${
                  b2bFeedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {b2bFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#4E6E28] shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>{b2bFeedback.text}</span>
              </div>
            )}

            <form
              onSubmit={handleWholesaleSubmit}
              noValidate
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                type="text"
                name="website_url"
                style={{ display: 'none' }}
                tabIndex={-1}
                autoComplete="off"
                value={b2bHoneypot}
                onChange={(e) => setB2bHoneypot(e.target.value)}
              />
              <div>
                <label
                  htmlFor="b2b-page-name"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Your Full Name *
                </label>
                <input
                  id="b2b-page-name"
                  value={b2bName}
                  onChange={(e) => setB2bName(sanitizeUserInput(e.target.value, 120))}
                  placeholder="e.g. Rajesh Agrawal"
                  className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="b2b-page-business"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Company / Shop Name *
                </label>
                <input
                  id="b2b-page-business"
                  value={b2bBusiness}
                  onChange={(e) => setB2bBusiness(sanitizeUserInput(e.target.value, 150))}
                  placeholder="e.g. Himalayan Herbal Traders"
                  className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="b2b-page-phone"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Phone / WhatsApp Number *
                </label>
                <input
                  id="b2b-page-phone"
                  value={b2bPhone}
                  onChange={(e) => setB2bPhone(sanitizeUserInput(e.target.value, 30))}
                  placeholder="e.g. +977 98510XXXXX"
                  className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="b2b-page-qty"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Estimated Order Quantity *
                </label>
                <input
                  id="b2b-page-qty"
                  value={b2bQuantity}
                  onChange={(e) => setB2bQuantity(sanitizeUserInput(e.target.value, 120))}
                  placeholder="e.g. 5,000 pouches (400g / 50g / 100g)"
                  className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="b2b-page-msg"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Custom Packing / White-Label Requirements
                </label>
                <textarea
                  id="b2b-page-msg"
                  rows={4}
                  value={b2bMessage}
                  onChange={(e) => setB2bMessage(sanitizeUserInput(e.target.value, 600))}
                  placeholder="Tell us about your 400g/50g Mehendi or 100g Herbal Powders wholesale inquiry..."
                  className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm"
                />
              </div>
              <button
                type="submit"
                className="sm:col-span-2 bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold py-3.5 rounded-xl transition-colors text-sm"
              >
                Submit Wholesale / White-Label Inquiry
              </button>
            </form>
          </div>
        </main>
      ) : (
        <main>
          {/* 2. HERO BANNER */}
          <HeroCarousel products={products} heroSlides={heroSlides} />

          {/* 3. SHOP BY CATEGORY (Immediate Visual Discovery Grid) */}
          <section
            id="shop-by-category"
            aria-label="Shop by Category"
            className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-10 pb-6 sm:pt-14 sm:pb-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#4E6E28]">
                  Guided Botanical Discovery
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E2418] mt-0.5">
                  Shop By Category
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-stone-600">
                Tap a category below to filter our 100% pure organic &amp; herbal collection
              </p>
            </div>

            {/* 2-Column Mobile / 3-Column Tablet / 6-Column Desktop Quick Category Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4">
              {[
                {
                  title: 'Hair Care',
                  subtitle: 'Mehendi & Hair Herbs',
                  count: '7 Products',
                  filter: 'Hair Care',
                  img: '/assets/aistudio/Gemini_Generated_Image_sg1g5csg1g5csg1g_f4bcdb4d-400w.webp',
                },
                {
                  title: 'Skin Care',
                  subtitle: 'Multani Mitti & Wax',
                  count: '2 Products',
                  filter: 'Skin Care',
                  img: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__6__813bd85d-400w.webp',
                },
                {
                  title: 'Herbal Powders',
                  subtitle: 'Pure 100g Single Herbs',
                  count: '6 Powders',
                  filter: 'Herbal Powders',
                  img: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__3__28a03b9f-400w.webp',
                },
                {
                  title: 'Natural Beauty',
                  subtitle: 'Glow & Grey Coverage',
                  count: '4 Rituals',
                  filter: 'Natural Beauty',
                  img: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__4__1c41b158-400w.webp',
                },
                {
                  title: 'Best Sellers',
                  subtitle: 'Top 4.9★ Rated',
                  count: 'Most Popular',
                  filter: 'Best Sellers',
                  img: '/assets/aistudio/Gemini_Generated_Image_agjg47agjg47agjg_bd9ac941-400w.webp',
                },
                {
                  title: 'Product Bundles',
                  subtitle: '1 Mehendi + 2 Herbs',
                  count: 'Save 15%',
                  filter: 'BUNDLE_SCROLL',
                  img: '/assets/aistudio/Gemini_Generated_Image_ht8tonht8tonht8t_f5b6207e-400w.webp',
                },
              ].map((catCard) => {
                const isActive =
                  catCard.filter !== 'BUNDLE_SCROLL' &&
                  selectedCategory === catCard.filter;
                return (
                  <button
                    key={catCard.title}
                    type="button"
                    aria-label={`${catCard.title} (${catCard.count}) — ${catCard.subtitle}`}
                    aria-pressed={catCard.filter !== 'BUNDLE_SCROLL' ? isActive : undefined}
                    onClick={() => {
                      if (catCard.filter === 'BUNDLE_SCROLL') {
                        document
                          .getElementById('bundle-builder')
                          ?.scrollIntoView({ behavior: 'smooth' });
                        return;
                      }
                      setCategory(catCard.filter);
                      document
                        .getElementById('best-sellers')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`group rounded-2xl p-2.5 sm:p-3 text-left border transition-all flex flex-col justify-between ${
                      isActive
                        ? 'bg-[#4E6E28] text-white border-[#4E6E28] shadow-md'
                        : 'bg-[#F7F4EB] hover:bg-[#EFECE1] text-[#1E2418] border-stone-200/90'
                    }`}
                  >
                    <span className="block w-full aspect-4/3 rounded-xl overflow-hidden bg-white mb-2 border border-stone-200/60">
                      <img
                        src={catCard.img}
                        alt=""
                        aria-hidden="true"
                        width={200}
                        height={150}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </span>
                    <span className="block">
                      <span
                        className={`inline-block text-[10px] font-bold uppercase tracking-wider ${
                          isActive ? 'text-amber-200' : 'text-[#4E6E28]'
                        }`}
                      >
                        {catCard.count}
                      </span>
                      <span className="block font-serif font-bold text-sm sm:text-base leading-snug">
                        {catCard.title}
                      </span>
                      <span
                        className={`block text-[11px] mt-0.5 leading-tight ${
                          isActive ? 'text-white/85' : 'text-stone-600'
                        }`}
                      >
                        {catCard.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. BEST-SELLING PRODUCTS & SMART PRODUCT DISCOVERY CATALOG */}
          <section
            id="best-sellers"
            aria-label="Sakshi Organic Product Catalog"
            className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10 sm:py-12"
          >
            <div className="text-center mb-6 sm:mb-8">
              <p className="text-xs font-semibold text-[#4E6E28]">
                2 Flagship Mehendi (400g &amp; 50g) · 6 Pure Ayurvedic Powders (100g) · Natural Honey Cold Wax
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold mt-1 text-[#1E2418]">
                Best-Selling Organic &amp; Herbal Products
              </h2>
            </div>

            {/* Smart Discovery Toolbar: Search + Suggestions, Category Filter, Price Filter & Sort */}
            <div className="bg-[#F7F4EB] rounded-2xl p-3 sm:p-5 border border-stone-200/90 mb-6 sm:mb-8 space-y-3.5">
              {/* Row 1: Catalog Search Input + Sort Selector */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                <div className="relative flex-1 flex items-center bg-white rounded-xl px-3 py-2.5 border border-stone-300 focus-within:border-[#4E6E28]">
                  <Search className="w-4 h-4 text-stone-500 mr-2 shrink-0" />
                  <input
                    type="search"
                    aria-label="Search products by name, ingredient, or benefit"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Organic Mehendi 400g, Indigo, Amla, Multani Mitti..."
                    className="bg-transparent text-xs sm:text-sm text-[#1E2418] placeholder:text-stone-400 focus:outline-none w-full"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear search filter"
                      onClick={() => setSearchQuery('')}
                      className="text-stone-400 hover:text-stone-700 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                  <label
                    htmlFor="sort-select"
                    className="text-xs font-bold text-stone-700 whitespace-nowrap flex items-center gap-1"
                  >
                    <Filter className="w-3.5 h-3.5 text-[#4E6E28]" />
                    <span>Sort by:</span>
                  </label>
                  <select
                    id="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as CatalogSortOption)}
                    className="bg-white text-xs font-bold px-3 py-2.5 rounded-xl border border-stone-300 text-[#1E2418] focus:outline-none focus:border-[#4E6E28]"
                  >
                    <option value="popular">Best Selling (Popular)</option>
                    <option value="rating-desc">Highest Rated (4.9★)</option>
                    <option value="newest">New Arrivals</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Clickable Search Suggestion Keywords */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <span className="text-[11px] font-bold text-stone-500 shrink-0">
                  Popular Searches:
                </span>
                {SEARCH_SUGGESTION_KEYWORDS.map((kw) => {
                  const isCurrentSearch =
                    searchQuery.trim().toLowerCase() === kw.query.toLowerCase();
                  return (
                    <button
                      key={kw.label}
                      type="button"
                      onClick={() =>
                        setSearchQuery(isCurrentSearch ? '' : kw.query)
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 transition-colors ${
                        isCurrentSearch
                          ? 'bg-[#4E6E28] text-white border-[#4E6E28]'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-[#4E6E28]'
                      }`}
                    >
                      {kw.label}
                    </button>
                  );
                })}
              </div>

              {/* Row 3: Discovery Category Filter Pills */}
              <div
                role="group"
                aria-label="Filter products by category"
                className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-stone-200/80"
              >
                {DISCOVERY_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      selectedCategory === cat
                        ? 'bg-[#4E6E28] text-white shadow-2xs'
                        : 'bg-white text-stone-700 border border-stone-200/80 hover:border-[#4E6E28] hover:text-[#1E2418]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Row 4: Price Range Filter Pills + Active Count */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-stone-200/80">
                <div
                  role="group"
                  aria-label="Filter products by price range"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  <span className="text-[11px] font-bold text-stone-500 mr-1">
                    Price:
                  </span>
                  {PRICE_FILTER_OPTIONS.map((pf) => (
                    <button
                      key={pf.id}
                      type="button"
                      onClick={() => setPriceRange(pf.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap ${
                        priceRange === pf.id
                          ? 'bg-[#1E2418] text-white'
                          : 'bg-white text-stone-700 border border-stone-200 hover:border-[#4E6E28]'
                      }`}
                    >
                      {pf.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-xs text-stone-600 font-semibold">
                  <span>
                    Showing <strong>{filteredProducts.length}</strong> of{' '}
                    {products.length} products
                  </span>
                  {(selectedCategory !== 'All' ||
                    searchQuery.trim() !== '' ||
                    priceRange !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setCategory('All');
                        setSearchQuery('');
                        setPriceRange('all');
                      }}
                      className="text-[#4E6E28] font-bold underline"
                    >
                      Reset All
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 2-COLUMN MOBILE PRODUCT GRID (Zero container overflow at 320px - 430px, full names, stacked buttons) */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
              {filteredProducts.map((product) => {
                const selectedSize =
                  cardSelectedSizes[product.id] || product.sizes[0] || '100g Pack';
                const { mrp: activeMrp, salePrice: activeSalePrice } =
                  getProductPriceForSize(product, selectedSize);
                const savePercent = calculateSavePercent(activeMrp, activeSalePrice);
                const unitPriceLabel = calculateUnitPriceLabel(
                  activeSalePrice,
                  selectedSize,
                  product.unitPriceLabel
                );
                const isWishlisted = wishlist.includes(product.id);
                const rating = product.rating ?? 4.9;
                const reviewCount = product.reviewCount ?? 320;
                const shortSizeLabel = selectedSize
                  .replace(' Pack', '')
                  .replace(' Tin', '');
                const productCanonicalUrl = `https://saskshioraagnic-zkvy.vercel.app/?product=${encodeURIComponent(
                  product.slug
                )}`;

                return (
                  <article
                    key={product.id}
                    itemScope
                    itemType="https://schema.org/Product"
                    className="group flex flex-col justify-between bg-white rounded-2xl border border-stone-200/90 p-2.5 sm:p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md min-w-0 overflow-hidden"
                  >
                    {/* Crawlable Schema.org Product Microdata */}
                    <meta itemProp="sku" content={`SAKSHI-${product.slug}`} />
                    <meta itemProp="brand" content="Sakshi Organic Mehendi" />
                    <meta itemProp="category" content={product.category} />
                    <meta itemProp="description" content={product.description} />
                    <link itemProp="url" href={productCanonicalUrl} />

                    <div>
                      {/* 1. Consistent Square Image Container + 2. Wishlist Button + 8. Discount Badge */}
                      <div className="relative aspect-square w-full bg-[#F7F4EB] rounded-xl overflow-hidden">
                        {savePercent > 0 && (
                          <span className="absolute top-2 right-2 z-20 bg-[#4E6E28] text-white text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md tabular-nums shadow-2xs">
                            Save {savePercent}%
                          </span>
                        )}

                        <button
                          type="button"
                          aria-label={
                            isWishlisted
                              ? `Remove ${product.name} from wishlist`
                              : `Add ${product.name} to wishlist`
                          }
                          onClick={() => toggleWishlist(product.id)}
                          className="absolute top-2 left-2 z-20 bg-white/95 hover:bg-white w-8 h-8 rounded-full shadow-xs flex items-center justify-center transition-colors"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              isWishlisted
                                ? 'fill-red-600 text-red-600'
                                : 'text-stone-600'
                            }`}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenProduct(product)}
                          aria-label={`View details for ${product.name}`}
                          className="w-full h-full block p-1.5 focus:outline-none relative"
                        >
                          <img
                            itemProp="image"
                            src={getThumbnailWebpUrl(product.packImage)}
                            srcSet={getResponsiveSrcSet(product.packImage)}
                            sizes="(max-width: 640px) 45vw, 280px"
                            width={320}
                            height={320}
                            alt={getDescriptiveProductAlt(product, 'pack')}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover rounded-lg transition-all duration-500 group-hover:scale-105 ${
                              product.resultImage &&
                              product.resultImage !== product.packImage
                                ? 'sm:group-hover:opacity-0'
                                : ''
                            }`}
                          />

                          {product.resultImage &&
                            product.resultImage !== product.packImage && (
                              <img
                                src={getThumbnailWebpUrl(product.resultImage)}
                                srcSet={getResponsiveSrcSet(product.resultImage)}
                                sizes="(max-width: 640px) 45vw, 280px"
                                width={320}
                                height={320}
                                alt={getDescriptiveProductAlt(product, 'result')}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className="hidden sm:block absolute inset-1.5 w-[calc(100%-0.75rem)] h-[calc(100%-0.75rem)] object-cover rounded-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                              />
                            )}
                        </button>
                      </div>

                      {/* 5. Category & Genuine Rating */}
                      <div className="pt-2.5 flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-[11px] font-semibold text-stone-500">
                        <span className="uppercase tracking-wider text-[#4E6E28] font-bold">
                          {product.category.replace(' (100g)', '')}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold tabular-nums shrink-0">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                          <span>
                            {rating.toFixed(1)} ({reviewCount})
                          </span>
                        </span>
                      </div>

                      {/* 3. Complete Product Name (Never Truncated!) */}
                      <h3 className="mt-1">
                        <button
                          type="button"
                          onClick={() => handleOpenProduct(product)}
                          className="text-left font-serif font-bold text-[13px] sm:text-[15px] leading-snug text-[#1E2418] hover:text-[#4E6E28] transition-colors break-words w-full"
                        >
                          <span itemProp="name">{product.name}</span>
                        </button>
                      </h3>

                      {/* 4. Clear Product Weight / Pack Size Selector */}
                      <div
                        role="group"
                        aria-label={`Select pack weight for ${product.name}`}
                        className="mt-2 flex flex-wrap items-center gap-1"
                      >
                        {product.sizes.map((size) => {
                          const isSelected = selectedSize === size;
                          return (
                            <button
                              key={size}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() =>
                                setCardSelectedSizes((prev) => ({
                                  ...prev,
                                  [product.id]: size,
                                }))
                              }
                              className={`px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-[#4E6E28] text-white border-[#4E6E28]'
                                  : 'bg-[#F7F4EB] text-stone-700 border-stone-300 hover:border-[#4E6E28]'
                              }`}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>

                      {/* 6. Current Price & 7. Original Price (MRP) */}
                      <div
                        itemProp="offers"
                        itemScope
                        itemType="https://schema.org/Offer"
                        className="mt-2.5 flex flex-wrap items-baseline gap-1.5 tabular-nums"
                      >
                        <meta itemProp="priceCurrency" content="NPR" />
                        <meta itemProp="price" content={String(activeSalePrice)} />
                        <link
                          itemProp="availability"
                          href="https://schema.org/InStock"
                        />
                        <span className="font-extrabold text-[#1E2418] text-sm sm:text-base">
                          Rs. {activeSalePrice}
                        </span>
                        {activeMrp > activeSalePrice && (
                          <span className="line-through text-stone-400 text-[11px] sm:text-xs">
                            Rs. {activeMrp}
                          </span>
                        )}
                        <span className="text-[10px] sm:text-[11px] text-[#4E6E28] font-semibold">
                          ({unitPriceLabel})
                        </span>
                      </div>
                    </div>

                    {/* 9. Full-Width Add-to-Cart Button & 10. Full-Width View-Details Option Inside Card */}
                    <div className="mt-3 pt-2 border-t border-stone-100 flex flex-col gap-1.5 w-full">
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(
                            product,
                            product.shades[0],
                            selectedSize,
                            1
                          )
                        }
                        className="w-full py-2 px-2 rounded-xl bg-[#4E6E28] hover:bg-[#3A531D] active:scale-[0.99] text-white text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1.5 tabular-nums shadow-2xs"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Add ({shortSizeLabel}) · Rs. {activeSalePrice}
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-label={`View full details for ${product.name}`}
                        onClick={() => handleOpenProduct(product)}
                        className="w-full py-1.5 px-2 rounded-xl bg-[#F7F4EB] hover:bg-[#EFECE1] border border-stone-200/90 text-[#1E2418] text-[11px] font-semibold transition-colors flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3 h-3 text-[#4E6E28] shrink-0" />
                        <span>View Details</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12 bg-[#F7F4EB] rounded-2xl border border-stone-200 mt-4">
                <p className="text-sm text-stone-600 font-medium">
                  No products matched your current search or filter criteria.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategory('All');
                    setSearchQuery('');
                    setPriceRange('all');
                  }}
                  className="mt-3 px-5 py-2.5 rounded-xl bg-[#4E6E28] text-white text-xs font-bold"
                >
                  Show All 9 Products
                </button>
              </div>
            )}
          </section>

          {/* 5. FEATURED HERBAL PRODUCTS SPOTLIGHT (6 Pure 100g Ayurvedic Powders) */}
          <section
            id="featured-herbal-powders"
            aria-label="Featured 100g Pure Ayurvedic Herbal Powders"
            className="bg-[#F7F4EB] py-12 sm:py-14 px-3 sm:px-6 lg:px-8 border-y border-stone-200"
          >
            <div className="max-w-7xl mx-auto space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#4E6E28]">
                    Triple-Sifted 100g Single-Herb Collection · Zero Fillers
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E2418] mt-1">
                    Featured 100g Pure Ayurvedic Herbal Powders
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl">
                    Combine our 100g single-herb botanical powders with Sakshi Organic Mehendi or use standalone for targeted root nutrition, natural jet-black grey coverage, and facial pore detox.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCategory('Herbal Powders');
                    document
                      .getElementById('best-sellers')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-white border border-stone-300 hover:border-[#4E6E28] text-xs font-bold text-[#1E2418] inline-flex items-center gap-1.5 shrink-0"
                >
                  <span>Filter All 6 Powders in Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#4E6E28]" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {featuredHerbalPowders.map((herb) => (
                  <div
                    key={herb.id}
                    className="bg-white rounded-2xl p-4 border border-stone-200/90 flex items-start gap-3.5 shadow-2xs"
                  >
                    <button
                      type="button"
                      aria-label={`View image and details for ${herb.name}`}
                      onClick={() => handleOpenProduct(herb)}
                      className="shrink-0 focus:outline-none"
                    >
                      <img
                        src={getThumbnailWebpUrl(herb.packImage)}
                        alt=""
                        aria-hidden="true"
                        width={84}
                        height={84}
                        loading="lazy"
                        decoding="async"
                        className="w-20 h-20 sm:w-22 sm:h-22 rounded-xl object-cover bg-[#F7F4EB] border border-stone-200"
                      />
                    </button>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4E6E28]">
                          100g Pure Pack
                        </span>
                        <span className="text-xs font-extrabold text-[#1E2418] tabular-nums">
                          Rs. {herb.salePrice}
                        </span>
                      </div>
                      <h3 className="font-serif font-bold text-sm text-[#1E2418] leading-snug">
                        {herb.name}
                      </h3>
                      <p className="text-[11px] text-stone-600 line-clamp-2 leading-relaxed">
                        {herb.ingredients}
                      </p>
                      <div className="pt-1 flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Add ${herb.name} 100g Pack to cart for Rs. ${herb.salePrice}`}
                          onClick={() =>
                            addToCart(herb, herb.shades[0], '100g Pack', 1)
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#4E6E28] hover:bg-[#3A531D] text-white text-[11px] font-bold transition-colors"
                        >
                          Add 100g · Rs. {herb.salePrice}
                        </button>
                        <button
                          type="button"
                          aria-label={`View details for ${herb.name}`}
                          onClick={() => handleOpenProduct(herb)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#F7F4EB] hover:bg-stone-200 text-[#1E2418] text-[11px] font-semibold transition-colors"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* RECENTLY VIEWED PRODUCTS SHELF (Appears dynamically when user views products) */}
          {recentlyViewedProducts.length > 0 && (
            <section
              aria-label="Recently Viewed Products"
              className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-10 pb-2"
            >
              <div className="bg-[#F7F4EB]/70 rounded-2xl p-4 sm:p-5 border border-stone-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-base sm:text-lg font-bold text-[#1E2418] flex items-center gap-2">
                    <History className="w-4 h-4 text-[#4E6E28]" />
                    <span>Recently Viewed Products</span>
                  </h2>
                  <span className="text-[11px] text-stone-500 font-medium">
                    Tap to reopen product details
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {recentlyViewedProducts.map((rv) => (
                    <button
                      key={rv.id}
                      type="button"
                      aria-label={`Reopen ${rv.name} (Rs. ${rv.salePrice})`}
                      onClick={() => handleOpenProduct(rv)}
                      className="bg-white hover:bg-stone-50 p-2.5 rounded-xl border border-stone-200 text-left flex items-center gap-2.5 transition-colors"
                    >
                      <img
                        src={getThumbnailWebpUrl(rv.packImage)}
                        alt=""
                        aria-hidden="true"
                        width={44}
                        height={44}
                        loading="lazy"
                        className="w-11 h-11 rounded-lg object-cover shrink-0 bg-[#F7F4EB]"
                      />
                      <span className="min-w-0 flex-1 block">
                        <span className="block text-xs font-bold text-[#1E2418] line-clamp-2 leading-tight">
                          {rv.name}
                        </span>
                        <span className="block text-[11px] font-extrabold text-[#4E6E28] mt-0.5 tabular-nums">
                          Rs. {rv.salePrice}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 6. BUILD YOUR BUNDLE SECTION (Save 15% with BUNDLE15) */}
          <section
            id="bundle-builder"
            className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-12 sm:py-16"
          >
            <div className="bg-[#F7F4EB] rounded-3xl p-4 sm:p-10 border border-stone-200/90 space-y-6 sm:space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#4E6E28]">
                    Custom Ritual Configurator · Automatic 15% Bundle Discount
                  </p>
                  <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#1E2418] mt-1">
                    Build Your Hair Care Bundle &amp; Save 15%
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-600 mt-1">
                    Pick <strong>1 Flagship Mehendi (400g Family Pack)</strong> + <strong>any 2 Pure 100g Ayurvedic Powders</strong> for a complete chemical-free hair &amp; skin care routine.
                  </p>
                </div>
                <div className="bg-[#4E6E28] text-white px-3.5 py-2 rounded-xl text-xs font-bold self-start md:self-auto">
                  Bundle Code Applied: BUNDLE15 (15% OFF)
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                {/* Left 8 Cols: Step 1 & Step 2 Pickers */}
                <div className="lg:col-span-8 space-y-6">
                  {/* Step 1: Choose 1 Mehendi (400g) */}
                  <div className="space-y-3">
                    <h3 className="text-xs sm:text-sm font-bold text-[#1E2418] uppercase tracking-wider">
                      Step 1: Choose 1 Flagship Mehendi (400g Family Pack)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {mehendiOptions.map((item) => {
                        const active = bundleMehendiSlug === item.slug;
                        const price400 = getProductPriceForSize(item, '400g Pack').salePrice;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={active}
                            aria-label={`${item.name} — 400g Family Pack, Rs. ${price400} (${
                              active ? 'Selected for Bundle' : 'Select 400g Pack'
                            })`}
                            onClick={() => {
                              setBundleMehendiSlug(item.slug);
                              setBundleFeedback(null);
                            }}
                            className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                              active
                                ? 'bg-white border-2 border-[#4E6E28] shadow-sm'
                                : 'bg-white/70 border-stone-200 hover:border-stone-400'
                            }`}
                          >
                            <img
                              src={getThumbnailWebpUrl(item.packImage)}
                              width={60}
                              height={60}
                              loading="lazy"
                              decoding="async"
                              alt=""
                              aria-hidden="true"
                              referrerPolicy="no-referrer"
                              className="w-15 h-15 rounded-xl object-cover shrink-0 border border-stone-200"
                            />
                            <span className="min-w-0 flex-1 block">
                              <span className="block text-xs font-bold text-[#1E2418] leading-snug">
                                {item.name}
                              </span>
                              <span className="block text-[11px] text-stone-500 mt-0.5">
                                400g Family Pack · Rs. {price400}
                              </span>
                              <span
                                className={`inline-block mt-1 text-[10px] font-bold uppercase tracking-wider ${
                                  active ? 'text-[#4E6E28]' : 'text-stone-400'
                                }`}
                              >
                                {active ? '✓ Selected for Bundle' : 'Select 400g Pack'}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Choose 2 Pure 100g Powders */}
                  <div className="space-y-3">
                    <h3 className="text-xs sm:text-sm font-bold text-[#1E2418] uppercase tracking-wider">
                      Step 2: Pick Any 2 Pure 100g Ayurvedic Powders ({selectedBundleHerbs.length}/2 Selected)
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                      {herbOptions.map((herb) => {
                        const isPicked = bundleHerbSlugs.includes(herb.slug);
                        const shortHerbName = herb.name
                          .replace('Sakshi Pure ', '')
                          .replace(' (100g)', '');
                        return (
                          <button
                            key={herb.id}
                            type="button"
                            aria-pressed={isPicked}
                            aria-label={`${shortHerbName} — 100g Pack, Rs. ${herb.salePrice} (${
                              isPicked ? 'Selected for Bundle' : 'Select for Bundle'
                            })`}
                            onClick={() => handleToggleBundleHerb(herb.slug)}
                            className={`p-2.5 sm:p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                              isPicked
                                ? 'bg-white border-2 border-[#4E6E28] shadow-xs'
                                : 'bg-white/70 border-stone-200 hover:border-stone-400'
                            }`}
                          >
                            <img
                              src={getThumbnailWebpUrl(herb.packImage)}
                              width={44}
                              height={44}
                              loading="lazy"
                              decoding="async"
                              alt=""
                              aria-hidden="true"
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded-lg object-cover shrink-0 border border-stone-200"
                            />
                            <span className="min-w-0 flex-1 block">
                              <span className="block text-xs font-bold text-[#1E2418] leading-tight">
                                {shortHerbName}
                              </span>
                              <span className="block text-[11px] text-[#4E6E28] font-bold tabular-nums mt-0.5">
                                100g · Rs. {herb.salePrice}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right 4 Cols: Live Bundle Summary Card */}
                <div className="lg:col-span-4 bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <div className="flex items-center gap-2">
                      <PackageCheck className="w-5 h-5 text-[#4E6E28]" />
                      <h3 className="font-serif font-bold text-lg text-[#1E2418]">
                        Your 3-Pack Bundle
                      </h3>
                    </div>
                    <span className="text-xs font-bold text-[#4E6E28]">
                      Save 15%
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-xs">
                    {selectedBundleMehendi && (
                      <li className="flex items-center justify-between gap-2">
                        <span className="font-medium text-stone-700">
                          1× {selectedBundleMehendi.name.replace(' (400g & 50g)', '')} (400g)
                        </span>
                        <span className="font-bold text-[#1E2418] tabular-nums shrink-0">
                          Rs. {getProductPriceForSize(selectedBundleMehendi, '400g Pack').salePrice}
                        </span>
                      </li>
                    )}
                    {selectedBundleHerbs.map((h) => (
                      <li
                        key={h.id}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="font-medium text-stone-700">
                          1× {h.name}
                        </span>
                        <span className="font-bold text-[#1E2418] tabular-nums shrink-0">
                          Rs. {h.salePrice}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-stone-200 pt-3 space-y-1.5 text-xs tabular-nums">
                    <div className="flex justify-between text-stone-500">
                      <span>Regular Price (3 Packs)</span>
                      <span className="line-through">
                        Rs. {bundlePricing.regularTotal}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#4E6E28] font-semibold">
                      <span>15% Bundle Discount</span>
                      <span>- Rs. {bundlePricing.savingsAmount}</span>
                    </div>
                    <div className="flex justify-between text-base font-extrabold text-[#1E2418] pt-1">
                      <span>Bundle Total</span>
                      <span>Rs. {bundlePricing.bundlePrice}</span>
                    </div>
                  </div>

                  {bundleFeedback && (
                    <div
                      role="status"
                      className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#4E6E28] shrink-0" />
                      <span>{bundleFeedback}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleAddBundleToCart}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 tabular-nums shadow-xs"
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>
                      Add 3-Pack Bundle — Rs. {bundlePricing.bundlePrice}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 7. WHY CHOOSE SAKSHI ORGANIC (5 Brand Pillars Since 2006) */}
          <section className="bg-[#4E6E28] text-white py-12 sm:py-14 px-4">
            <div className="max-w-7xl mx-auto text-center">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold mb-8">
                Why Choose Sakshi Organic Mehendi® (Since 2006)
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6 sm:gap-8">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-2xl border border-white/60 flex items-center justify-center mb-2.5">
                    <Award className="w-6 h-6" />
                  </div>
                  <h3 className="font-sans font-bold text-sm mb-1">
                    No.1 Brand in Nepal
                  </h3>
                  <p className="text-xs text-white/80 max-w-[180px]">
                    Trusted household Best Seller across Nepal since 2006.
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-2xl border border-white/60 flex items-center justify-center mb-2.5">
                    <Leaf className="w-6 h-6" />
                  </div>
                  <h3 className="font-sans font-bold text-sm mb-1">
                    400g &amp; 50g Mehendi
                  </h3>
                  <p className="text-xs text-white/80 max-w-[180px]">
                    100% Organic &amp; 100% Herbal Mehendi in 400g and 50g packs.
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-2xl border border-white/60 flex items-center justify-center mb-2.5">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h3 className="font-sans font-bold text-sm mb-1">
                    100g Pure Herbs
                  </h3>
                  <p className="text-xs text-white/80 max-w-[180px]">
                    Amla, Reetha, Shikakai, Multani Mitti, Indigo &amp; Methi in 100g packs.
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-2xl border border-white/60 flex items-center justify-center mb-2.5">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h3 className="font-sans font-bold text-sm mb-1">
                    Triple-Sifted Quality
                  </h3>
                  <p className="text-xs text-white/80 max-w-[180px]">
                    Micro-filtered organic leaves and herbs for lump-free paste.
                  </p>
                </div>

                <div className="col-span-2 md:col-span-1 flex flex-col items-center">
                  <div className="w-12 h-12 rounded-2xl border border-white/60 flex items-center justify-center mb-2.5">
                    <Ban className="w-6 h-6" />
                  </div>
                  <h3 className="font-sans font-bold text-sm mb-1">
                    Zero Chemicals
                  </h3>
                  <p className="text-xs text-white/80 max-w-[180px]">
                    100% Organic for Silky &amp; Shiny Hair. Zero PPD or ammonia.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 8. CUSTOMER REVIEWS */}
          <section
            id="customer-reviews"
            className="bg-[#F7F4EB] py-12 sm:py-16 px-3 sm:px-6 lg:px-8 border-b border-stone-200"
          >
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#4E6E28]">
                    Verified Nepal Buyers · 4.9★ Store Rating
                  </p>
                  <h2 className="font-serif text-2xl sm:text-4xl font-bold mt-1 text-[#1E2418]">
                    Customer Reviews
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewFormOpen(!reviewFormOpen)}
                  className="inline-flex items-center justify-center gap-2 bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold px-5 py-3 rounded-xl text-xs sm:text-sm transition-colors shrink-0"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  <span>
                    {reviewFormOpen
                      ? 'Close Review Form'
                      : 'Write a Customer Review'}
                  </span>
                </button>
              </div>

              {reviewFormOpen && (
                <div className="mb-10 bg-white rounded-2xl p-4 sm:p-8 border border-stone-200 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#1E2418]">
                        Share Your Experience with Sakshi Mehendi®
                      </h3>
                      <p className="text-xs text-stone-600 mt-0.5">
                        Your review helps fellow shoppers across Nepal choose the right pack and botanical blend.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={revGeoDetecting}
                      onClick={handleDetectReviewLocation}
                      className="inline-flex items-center gap-1.5 bg-[#F7F4EB] hover:bg-[#4E6E28] hover:text-white text-[#4E6E28] border border-[#4E6E28]/40 text-xs font-bold px-3.5 py-2 rounded-xl transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>
                        {revGeoDetecting
                          ? 'Detecting City...'
                          : 'Auto-Fill My City'}
                      </span>
                    </button>
                  </div>

                  {revFeedback && (
                    <div
                      role="status"
                      className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                        revFeedback.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-red-50 border-red-200 text-red-800'
                      }`}
                    >
                      {revFeedback.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#4E6E28] shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      )}
                      <span>{revFeedback.text}</span>
                    </div>
                  )}

                  <form
                    onSubmit={handleReviewSubmit}
                    noValidate
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
                  >
                    <input
                      type="text"
                      name="website_url"
                      style={{ display: 'none' }}
                      tabIndex={-1}
                      autoComplete="off"
                      value={revHoneypot}
                      onChange={(e) => setRevHoneypot(e.target.value)}
                    />
                    <div>
                      <label
                        htmlFor="review-author"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Your Name *
                      </label>
                      <input
                        id="review-author"
                        value={revAuthor}
                        onChange={(e) => setRevAuthor(sanitizeUserInput(e.target.value, 100))}
                        placeholder="e.g. Binita Adhikari"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="review-city"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Your City *
                      </label>
                      <input
                        id="review-city"
                        value={revCity}
                        onChange={(e) => setRevCity(sanitizeUserInput(e.target.value, 100))}
                        placeholder="e.g. Kathmandu, Pokhara"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
                      />
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {NEPAL_DELIVERY_HUBS.slice(0, 4).map((hub) => (
                          <button
                            key={hub.city}
                            type="button"
                            onClick={() => {
                              const loc = selectPresetNepalHub(hub.city);
                              setDeliveryLocation(loc);
                              setRevCity(loc.city);
                            }}
                            className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F7F4EB] hover:bg-[#4E6E28] hover:text-white text-stone-700 border border-stone-300 transition-colors"
                          >
                            {hub.city}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="review-product"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Product Purchased *
                      </label>
                      <select
                        id="review-product"
                        value={revProductSlug}
                        onChange={(e) => {
                          const slug = sanitizeUserInput(e.target.value, 120);
                          setRevProductSlug(slug);
                          const p = products.find((item) => item.slug === slug);
                          if (p && p.sizes[0]) setRevPackSize(p.sizes[0]);
                        }}
                        className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white font-medium"
                      >
                        {products.map((p) => (
                          <option key={p.slug} value={p.slug}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-stone-700 mb-1">
                        Star Rating *
                      </span>
                      <div className="flex items-center gap-1.5 py-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            aria-label={`Rate ${star} stars`}
                            onClick={() => setRevRating(star)}
                            className="p-1 rounded hover:bg-[#F7F4EB]"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= revRating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-stone-300'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="text-xs font-bold text-stone-700 ml-1">
                          {revRating}.0 / 5
                        </span>
                      </div>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label
                        htmlFor="review-comment"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Your Review *
                      </label>
                      <input
                        id="review-comment"
                        value={revComment}
                        onChange={(e) => setRevComment(sanitizeUserInput(e.target.value, 600))}
                        placeholder="Share how the 400g/50g Mehendi or 100g Ayurvedic Powder worked for your hair or skin..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-1 flex items-end">
                      <button
                        type="submit"
                        className="w-full bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-colors"
                      >
                        Publish Review
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                {reviews.slice(0, 6).map((rev) => {
                  const reviewedProd =
                    products.find((p) => p.slug === rev.productSlug) || products[0];
                  return (
                    <div
                      key={rev.id}
                      className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div
                            role="img"
                            aria-label={`${rev.rating} out of 5 stars`}
                            className="flex items-center gap-1 text-amber-500"
                          >
                            {[...Array(rev.rating || 5)].map((_, idx) => (
                              <Star
                                key={idx}
                                aria-hidden="true"
                                className="w-4 h-4 fill-amber-400 text-amber-400"
                              />
                            ))}
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4E6E28]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#4E6E28]" />
                            <span>Verified Buyer • {rev.city}</span>
                          </span>
                        </div>

                        <p className="text-sm text-stone-700 leading-relaxed mb-4">
                          “{rev.comment}”
                        </p>
                      </div>

                      <div className="border-t border-stone-100 pt-3.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {reviewedProd && (
                            <img
                              src={getThumbnailWebpUrl(reviewedProd.packImage)}
                              width={44}
                              height={44}
                              alt={getDescriptiveProductAlt(reviewedProd, 'pack')}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded-xl object-cover border border-stone-200 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-[#1E2418] truncate">
                              {rev.author}
                            </p>
                            <p className="text-[11px] text-[#4E6E28] font-medium truncate">
                              {rev.productName} ({rev.packSize})
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 9. EDUCATIONAL CONTENT: MIXING GUIDE & NATURAL HAIR COLOR SHADE CHART */}
          <section className="bg-[#EFECE1] py-12 sm:py-16 px-3 sm:px-6 lg:px-8 border-b border-stone-200">
            <div className="max-w-7xl mx-auto space-y-10 sm:space-y-12">
              <div className="text-center max-w-3xl mx-auto">
                <p className="text-xs font-bold uppercase tracking-widest text-[#4E6E28]">
                  Ayurvedic Ritual Guide · Zero Ammonia · Zero PPD
                </p>
                <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#1E2418] mt-1">
                  How to Mix &amp; Customize Your Natural Hair Shade
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mt-2">
                  Achieve salon-grade grey coverage and mirror-like shine at home by pairing our 400g/50g Mehendi with pure 100g botanical powders.
                </p>
              </div>

              {/* 4-Step Preparation Guide */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                <div className="bg-white p-5 rounded-2xl border border-stone-200/90 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#4E6E28]">
                      01. Soak &amp; Infuse
                    </span>
                    <Droplets className="w-4 h-4 text-[#4E6E28]" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#1E2418]">
                    Warm Water or Black Tea
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Mix 50g (short hair) or 100g from the 400g Mehendi pack with lukewarm water or brewed black tea in a non-metallic bowl.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-stone-200/90 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#4E6E28]">
                      02. Botanical Release
                    </span>
                    <Clock className="w-4 h-4 text-[#4E6E28]" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#1E2418]">
                    Rest for 45–60 Minutes
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Let the triple-sifted microfine paste rest so natural Lawsonia dye molecules and 7 Ayurvedic herbs activate fully.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-stone-200/90 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#4E6E28]">
                      03. Root-to-Tip Coat
                    </span>
                    <Sparkles className="w-4 h-4 text-[#4E6E28]" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#1E2418]">
                    Apply for 60–90 Minutes
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Section clean, oil-free hair and apply evenly from roots to ends. Cover with a shower cap to lock in herbal moisture.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-stone-200/90 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#4E6E28]">
                      04. Rinse &amp; Lock Color
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-[#4E6E28]" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#1E2418]">
                    Plain Water Rinse
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Rinse with plain lukewarm water. Wait 24–48 hours before washing with Sakshi Reetha &amp; Shikakai for deep color oxidation.
                  </p>
                </div>
              </div>

              {/* Natural Hair Color Shade Chart */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="w-10 h-10 rounded-full shrink-0 border-2 border-white shadow-md"
                        style={{
                          background: 'radial-gradient(circle at 30% 30%, #A94424, #631D0B)',
                        }}
                      />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E6E28]">
                          Shade 01 · Natural Auburn
                        </p>
                        <h3 className="font-serif font-bold text-lg text-[#1E2418]">
                          Rich Copper Auburn Shine
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      <strong>Formula:</strong> 100% Sakshi Organic Mehendi (400g Pack) soaked in warm black tea water for 60 mins. Imparts warm auburn highlights and cooling scalp relief.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const org = products.find((p) => p.slug === 'sakshi-organic-mehendi') || products[0];
                      if (org) addToCart(org, org.shades[0], '400g Pack', 1);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#F7F4EB] hover:bg-[#4E6E28] hover:text-white text-[#1E2418] text-xs font-bold transition-colors tabular-nums"
                  >
                    Add Auburn Formula (400g) — Rs. 320
                  </button>
                </div>

                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="w-10 h-10 rounded-full shrink-0 border-2 border-white shadow-md"
                        style={{
                          background: 'radial-gradient(circle at 30% 30%, #5B3829, #2E1910)',
                        }}
                      />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E6E28]">
                          Shade 02 · Cool Dark Brown
                        </p>
                        <h3 className="font-serif font-bold text-lg text-[#1E2418]">
                          Deep Espresso Brown
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      <strong>Formula:</strong> 3 parts Sakshi Herbal Mehendi (400g) + 1 part Sakshi Pure Amla Powder (100g). Vitamin-C tannins tone down red into a rich natural espresso brown.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const herb = products.find((p) => p.slug === 'sakshi-herbal-mehendi');
                      const amla = products.find((p) => p.slug === 'sakshi-amla-powder-100g');
                      if (herb) addToCart(herb, herb.shades[0], '400g Pack', 1);
                      if (amla) addToCart(amla, amla.shades[0], '100g Pack', 1);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#F7F4EB] hover:bg-[#4E6E28] hover:text-white text-[#1E2418] text-xs font-bold transition-colors tabular-nums"
                  >
                    Add Brown Duo (Herbal 400g + Amla 100g) — Rs. 515
                  </button>
                </div>

                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="w-10 h-10 rounded-full shrink-0 border-2 border-white shadow-md"
                        style={{
                          background: 'radial-gradient(circle at 30% 30%, #2C3038, #0F1115)',
                        }}
                      />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E6E28]">
                          Shade 03 · 100% Grey Coverage
                        </p>
                        <h3 className="font-serif font-bold text-lg text-[#1E2418]">
                          Natural Jet Black (2-Step)
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      <strong>Formula:</strong> Step 1: Apply Sakshi Organic Mehendi (400g) &amp; rinse. Step 2: Apply Sakshi Pure Indigo Leaf Powder (100g) for 60 mins for chemical-free black hair.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const org = products.find((p) => p.slug === 'sakshi-organic-mehendi');
                      const ind = products.find((p) => p.slug === 'sakshi-indigo-powder-100g');
                      if (org) addToCart(org, org.shades[0], '400g Pack', 1);
                      if (ind) addToCart(ind, ind.shades[0], '100g Pack', 1);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#F7F4EB] hover:bg-[#4E6E28] hover:text-white text-[#1E2418] text-xs font-bold transition-colors tabular-nums"
                  >
                    Add 2-Step Black Kit (Organic 400g + Indigo 100g) — Rs. 530
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 10. FREQUENTLY ASKED QUESTIONS & WHOLESALE CALLOUT */}
          <section
            id="customer-faq"
            aria-label="Frequently Asked Questions"
            className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10"
          >
            <div className="space-y-6">
              <div className="text-center max-w-2xl mx-auto">
                <p className="text-xs font-bold uppercase tracking-widest text-[#4E6E28]">
                  Customer Care &amp; Usage FAQ
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E2418] mt-1">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <details className="bg-[#F7F4EB] p-5 rounded-2xl border border-stone-200 group" open>
                  <summary className="font-bold text-sm text-[#1E2418] cursor-pointer">
                    What are the 2 main Mehendi products and pack sizes at Sakshi Mehendi®?
                  </summary>
                  <p className="text-xs sm:text-sm text-stone-700 mt-2 leading-relaxed">
                    Sakshi Mehendi® (No.1 Brand in Nepal Since 2006) offers <strong>Sakshi 100% Organic Mehendi</strong> (Rs. 320 for 400g, Rs. 55 for 50g) and <strong>Sakshi 100% Herbal Mehendi</strong> (Rs. 350 for 400g, Rs. 65 for 50g). Both are 100% chemical-free, triple-sifted microfine powders.
                  </p>
                </details>

                <details className="bg-[#F7F4EB] p-5 rounded-2xl border border-stone-200 group" open>
                  <summary className="font-bold text-sm text-[#1E2418] cursor-pointer">
                    Which 100g pure Ayurvedic hair and skin care powders do you offer?
                  </summary>
                  <p className="text-xs sm:text-sm text-stone-700 mt-2 leading-relaxed">
                    All 6 pure single-herb powders come in <strong>100g packs</strong>: <strong>Pure Amla Powder (100g, Rs. 165)</strong>, <strong>Pure Reetha Powder (100g, Rs. 165)</strong>, <strong>Pure Shikakai Powder (100g, Rs. 175)</strong>, <strong>Pure Multani Mitti Powder for Skin Care (100g, Rs. 145)</strong>, <strong>Pure Indigo Powder (100g, Rs. 210)</strong>, and <strong>Pure Methi Powder (100g, Rs. 160)</strong>.
                  </p>
                </details>

                <details className="bg-[#F7F4EB] p-5 rounded-2xl border border-stone-200 group">
                  <summary className="font-bold text-sm text-[#1E2418] cursor-pointer">
                    How fast is delivery across Nepal and which payment methods are accepted?
                  </summary>
                  <p className="text-xs sm:text-sm text-stone-700 mt-2 leading-relaxed">
                    We offer same-day / 24-hour dispatch in Kathmandu Valley &amp; Birgunj and 1–2 day express delivery to Pokhara, Biratnagar, Chitwan, Butwal, and Dharan. Pay securely via <strong>eSewa, Khalti, Fonepay, ConnectIPS, or Cash on Delivery (COD)</strong>.
                  </p>
                </details>

                <details className="bg-[#F7F4EB] p-5 rounded-2xl border border-stone-200 group">
                  <summary className="font-bold text-sm text-[#1E2418] cursor-pointer">
                    How do I get 15% OFF when buying Mehendi and Herbal Powders together?
                  </summary>
                  <p className="text-xs sm:text-sm text-stone-700 mt-2 leading-relaxed">
                    Use our interactive <strong>Build Your Hair Care Bundle</strong> tool above to select 1 Mehendi (400g Pack) + any 2 Ayurvedic Powders (100g Packs) and automatically save 15% with code <strong>BUNDLE15</strong>.
                  </p>
                </details>
              </div>
            </div>

            <div className="bg-[#1E2418] text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center md:text-left">
                <p className="text-xs font-bold uppercase tracking-widest text-[#D8A128]">
                  Salons, Distributors &amp; Retail Partners Across Nepal
                </p>
                <h3 className="font-serif text-xl sm:text-2xl font-bold">
                  Looking for Bulk Wholesale or Custom White-Label Pouches?
                </h3>
                <p className="text-xs sm:text-sm text-stone-300">
                  Direct factory pricing from our Kathmandu &amp; Birgunj hubs for 400g/50g Mehendi &amp; 100g Herbal Powders.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveView('b2b');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold px-6 py-3.5 rounded-xl text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
              >
                <span>Open Wholesale Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        </main>
      )}

      {/* 11. FOOTER */}
      <footer
        id="footer-contact"
        className="bg-[#4E6E28] text-white pt-14 pb-8 px-4 mt-auto"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-white/20">
          {/* Brand Column */}
          <div className="space-y-3">
            <div className="bg-[#F7F4EB] p-2.5 rounded-xl inline-block">
              <img
                src="/assets/sakshi-logo.svg"
                alt="Sakshi Organic Mehendi"
                width={132}
                height={48}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-12 w-auto"
              />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-200">
              No.1 Brand in Nepal · Best Seller Since 2006
            </p>
            <p className="text-xs text-white/85 leading-relaxed">
              100% Organic &amp; 100% Herbal Mehendi (400g &amp; 50g) + 100g Pure Amla, Reetha, Shikakai, Multani Mitti, Indigo, Methi &amp; Natural Honey Cold Wax.
            </p>
          </div>

          {/* Policies */}
          <div>
            <h3 className="font-sans font-bold text-base mb-4">Policies</h3>
            <ul className="space-y-2 text-xs sm:text-sm text-white/85">
              <li>
                <button
                  type="button"
                  onClick={() => setActiveView('about')}
                  className="hover:underline"
                >
                  Privacy &amp; Quality Guarantee
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveView('about')}
                  className="hover:underline"
                >
                  Return &amp; Refund Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveView('about')}
                  className="hover:underline"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveView('home')}
                  className="hover:underline"
                >
                  Free Shipping Above Rs. 1,000
                </button>
              </li>
            </ul>
          </div>

          {/* Shop & Information */}
          <div>
            <h3 className="font-sans font-bold text-base mb-4">Quick Links</h3>
            <ul className="space-y-2 text-xs sm:text-sm text-white/85">
              <li>
                <button
                  type="button"
                  onClick={() => setActiveView('about')}
                  className="hover:underline"
                >
                  About Us (Since 2006)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('home');
                    setTimeout(() => {
                      document
                        .getElementById('bundle-builder')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }, 50);
                  }}
                  className="hover:underline"
                >
                  Build Your Hair Care Bundle (Save 15%)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveView('b2b')}
                  className="hover:underline"
                >
                  Wholesale &amp; Salon Supply
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('home');
                    setCategory('All');
                  }}
                  className="hover:underline"
                >
                  400g/50g Mehendi &amp; 100g Herbs Catalog
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-sans font-bold text-base mb-4">
              Customer Service
            </h3>
            <div className="space-y-2.5 text-xs sm:text-sm text-white/90">
              <p className="font-bold">SAKSHI MEHENDI® OFFICIAL NEPAL</p>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Kathmandu &amp; Birgunj Distribution Hub, Nepal</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0" />
                <a
                  href="mailto:lbhenna56@gmail.com"
                  className="underline font-semibold"
                >
                  lbhenna56@gmail.com
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0" />
                <a href="tel:+9779828102717" className="underline font-semibold">
                  +977 9828102717
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Verified Nepal Payment & Delivery Trust Strip in Footer */}
        <div className="max-w-7xl mx-auto pt-6 pb-5 border-b border-white/15 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-semibold text-white/95 mr-1 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-200 shrink-0" />
              <span>100% Secure Nepal Payment Gateways:</span>
            </span>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white shadow-xs border border-white/80">
              <svg
                viewBox="0 0 32 32"
                className="w-5 h-5 shrink-0"
                aria-hidden="true"
              >
                <circle cx="16" cy="16" r="15" fill="#60BB46" />
                <path
                  d="M21.5 14.2c-.3-2.6-2.4-4.4-5.3-4.4-3.3 0-5.7 2.5-5.7 5.9 0 3.5 2.4 5.8 5.9 5.8 2.4 0 4.3-1.1 5-3h-2.7c-.5.7-1.3 1.1-2.3 1.1-1.7 0-2.9-1-3.1-2.7h8.2v-1.2c0-.5 0-1-.1-1.5zm-8.1.4c.3-1.6 1.4-2.6 2.9-2.6s2.6 1 2.8 2.6h-5.7z"
                  fill="#FFFFFF"
                />
              </svg>
              <span className="font-extrabold text-xs tracking-tight text-[#2E7D18]">
                eSewa
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white shadow-xs border border-white/80">
              <svg
                viewBox="0 0 32 32"
                className="w-5 h-5 shrink-0"
                aria-hidden="true"
              >
                <rect x="1" y="1" width="30" height="30" rx="8" fill="#5C2D91" />
                <path
                  d="M10 8.5h3v6.8l5.8-6.8h3.7l-6.3 7.2L23 23.5h-3.8l-5.1-6.1-1.1 1.2v4.9h-3V8.5z"
                  fill="#FFFFFF"
                />
                <circle cx="23.5" cy="9.5" r="2" fill="#F58220" />
              </svg>
              <span className="font-extrabold text-xs tracking-tight text-[#5C2D91]">
                Khalti
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white shadow-xs border border-white/80">
              <svg
                viewBox="0 0 32 32"
                className="w-5 h-5 shrink-0"
                aria-hidden="true"
              >
                <rect x="1" y="1" width="30" height="30" rx="8" fill="#D32F2F" />
                <rect x="7" y="7" width="7" height="7" rx="1.5" fill="#FFFFFF" />
                <rect x="18" y="7" width="7" height="7" rx="1.5" fill="#FFFFFF" />
                <rect x="7" y="18" width="7" height="7" rx="1.5" fill="#FFFFFF" />
                <path d="M18 18h3.5v3.5H18V18zm3.5 3.5H25V25h-3.5v-3.5z" fill="#FFFFFF" />
              </svg>
              <span className="font-extrabold text-xs tracking-tight text-[#D32F2F]">
                fonepay
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white shadow-xs border border-white/80">
              <svg
                viewBox="0 0 32 32"
                className="w-5 h-5 shrink-0"
                aria-hidden="true"
              >
                <circle cx="16" cy="16" r="15" fill="#1E3A8A" />
                <path
                  d="M10 13.5a6.5 6.5 0 0 1 11.2-2.2l-2.1 1.7a3.8 3.8 0 0 0-6.6 2.5c0 2.1 1.7 3.8 3.8 3.8 1.4 0 2.7-.8 3.3-2l2.3 1.4A6.5 6.5 0 0 1 10 13.5z"
                  fill="#FFFFFF"
                />
                <circle cx="22" cy="16" r="3" fill="#EF4444" />
              </svg>
              <span className="font-extrabold text-xs tracking-tight text-[#1E3A8A]">
                connect<span className="text-[#DC2626]">IPS</span>
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-950 shadow-xs border border-amber-200">
              <svg
                viewBox="0 0 32 32"
                className="w-5 h-5 shrink-0"
                aria-hidden="true"
              >
                <rect x="1" y="1" width="30" height="30" rx="8" fill="#15803D" />
                <rect x="6" y="10" width="20" height="12" rx="2" fill="#FFFFFF" />
                <circle cx="16" cy="16" r="3.2" fill="#15803D" />
              </svg>
              <span className="font-extrabold text-xs tracking-tight text-[#1E2418]">
                Cash on Delivery (COD)
              </span>
            </div>
          </div>

          <div className="text-white/90">
            Country/region: <strong>Nepal · Currency: NPR (Rs.)</strong>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-5 flex flex-col sm:flex-row items-center justify-between text-xs text-white/80 gap-4">
          <p
            onClick={() => {
              const next = footerClickCount + 1;
              if (next >= 3) {
                setFooterClickCount(0);
                setActiveView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                setFooterClickCount(next);
              }
            }}
            className="select-none cursor-default"
          >
            © {new Date().getFullYear()} Sakshi Mehendi® (Organic Mehendi Since
            2006) — No.1 Brand in Nepal. All rights reserved.
          </p>
          <p className="text-white/75">
            100% Pure &amp; Lab-Tested Botanicals · Zero Ammonia · Zero PPD
          </p>
        </div>
      </footer>

      {/* MODALS & DRAWERS */}
      {selectedProduct && (
        <Suspense fallback={null}>
          <ProductDetailModal
            product={selectedProduct}
            allProducts={products}
            onClose={() => handleOpenProduct(null)}
            onSelectProduct={handleOpenProduct}
          />
        </Suspense>
      )}

      {(isCartOpen || cartActivated) && (
        <Suspense fallback={null}>
          <CartAndCheckout />
        </Suspense>
      )}
    </div>
  );
}
