import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Heart,
  Search,
  ChevronDown,
  ChevronRight,
  X,
  Sparkles,
  Leaf,
  MapPin,
  Navigation,
  CheckCircle2,
  Menu,
  Package,
  Award,
  Phone,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  HAIR_CARE_CATEGORIES,
  SKIN_CARE_CATEGORIES,
} from '../data/seedData';
import {
  calculateCartTotals,
  NEPAL_DELIVERY_HUBS,
  SEARCH_SUGGESTION_KEYWORDS,
  filterAndSortProducts,
  sanitizeUserInput,
  type Product,
} from '../utils/commerce';
import {
  detectBrowserGeolocation,
  selectPresetNepalHub,
} from '../utils/geoClient';
import { isSecretAdminTriggerQuery } from '../utils/merchantCms';
import { getThumbnailWebpUrl } from '../utils/imageOptimization';

interface HeaderProps {
  products: Product[];
  activeView: 'home' | 'about' | 'b2b' | 'admin';
  setActiveView: (view: 'home' | 'about' | 'b2b' | 'admin') => void;
  onSelectProduct: (product: Product) => void;
}

export const Header: React.FC<HeaderProps> = ({
  products,
  activeView,
  setActiveView,
  onSelectProduct,
}) => {
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [desktopSearchFocused, setDesktopSearchFocused] = useState(false);
  const [geoPopoverOpen, setGeoPopoverOpen] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoMessage, setGeoMessage] = useState('');

  const {
    cart,
    wishlist,
    discountPercent,
    searchQuery,
    selectedCategory,
    deliveryLocation,
    setCartOpen,
    addToCart,
    setCategory,
    setSearchQuery,
    setDeliveryLocation,
  } = useStore();

  const { itemCount } = calculateCartTotals(cart, discountPercent);

  const autocompleteMatches = useMemo(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return products.slice(0, 4);
    return filterAndSortProducts(products, 'All', trimmed, 'popular').slice(0, 5);
  }, [products, searchQuery]);

  const handleDetectGps = async () => {
    setGeoLoading(true);
    setGeoMessage('Detecting your nearest Nepal delivery hub...');
    const res = await detectBrowserGeolocation(
      deliveryLocation?.city || 'Kathmandu'
    );
    setDeliveryLocation(res.location);
    setGeoMessage(`Verified delivery hub: ${res.location.city} (${res.location.eta})`);
    setGeoLoading(false);
  };

  const handleSelectHub = (cityName: string) => {
    const loc = selectPresetNepalHub(cityName);
    setDeliveryLocation(loc);
    setGeoMessage(`Delivery hub set to ${loc.city} (${loc.eta}).`);
  };

  const navigateToCatalog = (category: string) => {
    setActiveView('home');
    setCategory(category);
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
    setTimeout(() => {
      document.getElementById('best-sellers')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const scrollToSection = (sectionId: string) => {
    setActiveView('home');
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleSearchInputChange = (rawVal: string) => {
    const cleaned = sanitizeUserInput(rawVal, 120);
    if (isSecretAdminTriggerQuery(cleaned)) {
      setSearchQuery('');
      setMobileSearchOpen(false);
      setDesktopSearchFocused(false);
      setActiveView('admin');
      return;
    }
    setSearchQuery(cleaned);
    if (activeView !== 'home') setActiveView('home');
  };

  const handleSelectSuggestion = (keyword: string) => {
    setSearchQuery(keyword);
    setActiveView('home');
    setDesktopSearchFocused(false);
    setTimeout(() => {
      document.getElementById('best-sellers')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const featuredMenuProducts = [
    products.find((p) => p.slug === 'sakshi-organic-mehendi') || products[0],
    products.find((p) => p.slug === 'sakshi-herbal-mehendi') || products[1],
    products.find((p) => p.slug === 'sakshi-multani-mitti-powder-100g') || products[5],
  ].filter(Boolean) as Product[];

  return (
    <>
      {/* TOP ANNOUNCEMENT BAR */}
      <div className="bg-[#4E6E28] text-white text-[11px] sm:text-xs py-1.5 px-3 text-center font-medium tracking-wide">
        <span>No.1 Brand in Nepal Since 2006 · Code </span>
        <strong className="underline font-bold">FIRST10</strong>
        <span> (10% OFF) · Free Delivery &gt; Rs. 1,000 · eSewa, Khalti &amp; COD</span>
      </div>

      {/* STICKY MOBILE-FIRST HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
          {/* PRIMARY HEADER ROW (Zero overlap across 320px - 1440px) */}
          <div className="flex items-center justify-between gap-1.5 sm:gap-3 h-14 sm:h-16">
            {/* Left Group: Mobile Hamburger Menu + Properly Sized Sakshi Organic Logo */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink-0">
              <button
                type="button"
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#1E2418] hover:bg-[#F7F4EB] active:scale-95 transition-all shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveView('home');
                  setCategory('All');
                }}
                aria-label="Sakshi Organic Mehendi Home"
                className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4E6E28] rounded-lg"
              >
                <img
                  src="/assets/sakshi-logo.svg"
                  alt="Sakshi Organic Mehendi — No.1 Brand in Nepal Since 2006"
                  width={126}
                  height={44}
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="h-9 sm:h-11 w-auto object-contain shrink-0 transition-transform duration-200 hover:scale-105"
                />
              </button>
            </div>

            {/* Center Group: Desktop Primary Navigation Links */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-4 xl:gap-5 text-xs xl:text-sm font-medium"
            >
              <button
                type="button"
                onClick={() => {
                  setActiveView('home');
                  setCategory('All');
                }}
                className={`hover:text-[#4E6E28] transition-colors whitespace-nowrap shrink-0 py-1 ${
                  activeView === 'home' && selectedCategory === 'All'
                    ? 'text-[#4E6E28] font-semibold'
                    : 'text-[#1E2418]'
                }`}
              >
                Home
              </button>

              <div
                className="relative"
                onMouseEnter={() => setMegaMenuOpen(true)}
                onMouseLeave={() => setMegaMenuOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={megaMenuOpen}
                  onClick={() => setMegaMenuOpen(!megaMenuOpen)}
                  className="flex items-center gap-1 hover:text-[#4E6E28] transition-colors whitespace-nowrap shrink-0 py-1 text-[#1E2418]"
                >
                  <span>Our Products</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {/* MEGA-MENU DROPDOWN */}
                {megaMenuOpen && (
                  <div className="fixed left-0 right-0 top-[64px] bg-white border-b border-stone-200 shadow-xl z-50 py-7 px-6 max-h-[82vh] overflow-y-auto">
                    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Column 1: Hair Care */}
                      <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-stone-200 pb-4 lg:pb-0 lg:pr-5">
                        <p className="font-serif text-base font-bold text-[#1E2418] flex items-center gap-1.5 mb-3">
                          <Leaf className="w-4 h-4 text-[#4E6E28]" />
                          <span>Hair Care (Mehendi &amp; Herbs)</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => navigateToCatalog('Hair Care')}
                          className="w-full text-left mb-2 py-2 px-3 rounded-lg bg-[#F7F4EB] hover:bg-[#4E6E28] hover:text-white text-[#4E6E28] text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-between"
                        >
                          <span>All Mehendi (400g/50g) &amp; Herbs</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <ul className="space-y-1 text-sm">
                          {HAIR_CARE_CATEGORIES.map((cat) => (
                            <li key={cat}>
                              <button
                                type="button"
                                onClick={() => navigateToCatalog(cat)}
                                className="w-full text-left py-2 px-3 rounded-lg hover:bg-[#F7F4EB] hover:text-[#4E6E28] font-medium transition-colors flex items-center justify-between whitespace-nowrap"
                              >
                                <span>{cat}</span>
                                <ChevronRight className="w-4 h-4 opacity-50" />
                              </button>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-2 px-3 text-[11px] text-stone-500">
                          • Organic &amp; Herbal Mehendi: <strong>400g &amp; 50g</strong>
                          <br />• Amla, Reetha, Shikakai, Indigo, Methi: <strong>100g</strong>
                        </p>
                      </div>

                      {/* Column 2: Skin Care */}
                      <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-stone-200 pb-4 lg:pb-0 lg:pr-5">
                        <p className="font-serif text-base font-bold text-[#1E2418] flex items-center gap-1.5 mb-3">
                          <Sparkles className="w-4 h-4 text-[#9C641C]" />
                          <span>Skin Care &amp; Cold Wax</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => navigateToCatalog('Skin Care')}
                          className="w-full text-left mb-2 py-2 px-3 rounded-lg bg-[#F7F4EB] hover:bg-[#9C641C] hover:text-white text-[#9C641C] text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-between"
                        >
                          <span>All Skin Care &amp; Wax</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <ul className="space-y-1 text-sm">
                          {SKIN_CARE_CATEGORIES.map((cat) => (
                            <li key={cat}>
                              <button
                                type="button"
                                onClick={() => navigateToCatalog(cat)}
                                className="w-full text-left py-2 px-3 rounded-lg hover:bg-[#F7F4EB] hover:text-[#9C641C] font-medium transition-colors flex items-center justify-between whitespace-nowrap"
                              >
                                <span>{cat}</span>
                                <ChevronRight className="w-4 h-4 opacity-50" />
                              </button>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-2 px-3 text-[11px] text-stone-500">
                          • Pure Multani Mitti Clay: <strong>100g Pack</strong>
                          <br />• Sakshi Honey Cold Wax: <strong>300g &amp; 100g</strong>
                        </p>
                      </div>

                      {/* Column 3: 3 Featured Products */}
                      <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {featuredMenuProducts.map((prod) => (
                          <div
                            key={prod.id}
                            className="bg-[#F7F4EB] rounded-2xl p-3.5 flex flex-col items-center text-center border border-stone-200/70"
                          >
                            <button
                              type="button"
                              aria-label={`View ${prod.name}`}
                              onClick={() => {
                                setMegaMenuOpen(false);
                                onSelectProduct(prod);
                              }}
                              className="w-full flex justify-center focus:outline-none"
                            >
                              <img
                                src={getThumbnailWebpUrl(prod.packImage)}
                                alt=""
                                aria-hidden="true"
                                width={96}
                                height={96}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className="h-24 w-24 object-cover mb-2 rounded-xl shadow-xs border border-white"
                              />
                            </button>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#4E6E28]">
                              {prod.category}
                            </span>
                            <p className="font-semibold text-xs text-[#1E2418] mt-0.5">
                              {prod.name}
                            </p>
                            <div className="mt-1 mb-2 text-xs tabular-nums">
                              <span className="line-through text-stone-400 mr-1.5">
                                Rs. {prod.mrp}
                              </span>
                              <span className="font-bold text-[#4E6E28]">
                                Rs. {prod.salePrice}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                addToCart(prod);
                                setMegaMenuOpen(false);
                              }}
                              className="w-full py-1.5 px-3 bg-white border border-[#1E2418] text-[11px] font-bold uppercase tracking-wider rounded-lg hover:bg-[#4E6E28] hover:text-white hover:border-[#4E6E28] transition-colors whitespace-nowrap"
                            >
                              Add to Cart
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => navigateToCatalog('Hair Care')}
                className="hover:text-[#4E6E28] transition-colors whitespace-nowrap shrink-0 py-1 text-[#1E2418]"
              >
                Hair Care
              </button>

              <button
                type="button"
                onClick={() => navigateToCatalog('Skin Care')}
                className="hover:text-[#4E6E28] transition-colors whitespace-nowrap shrink-0 py-1 text-[#1E2418]"
              >
                Skin Care
              </button>

              <button
                type="button"
                onClick={() => navigateToCatalog('Herbal Powders')}
                className="hover:text-[#4E6E28] transition-colors whitespace-nowrap shrink-0 py-1 text-[#1E2418]"
              >
                Herbal Powders
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('bundle-builder')}
                className="hover:text-[#4E6E28] transition-colors whitespace-nowrap shrink-0 py-1 text-[#4E6E28] font-semibold"
              >
                Bundles (-15%)
              </button>

              <button
                type="button"
                onClick={() => setActiveView('b2b')}
                className={`hover:text-[#4E6E28] transition-colors whitespace-nowrap shrink-0 py-1 ${
                  activeView === 'b2b' ? 'text-[#4E6E28] font-semibold' : 'text-[#1E2418]'
                }`}
              >
                Wholesale
              </button>

              <button
                type="button"
                onClick={() => setActiveView('about')}
                className={`hover:text-[#4E6E28] transition-colors whitespace-nowrap shrink-0 py-1 ${
                  activeView === 'about' ? 'text-[#4E6E28] font-semibold' : 'text-[#1E2418]'
                }`}
              >
                About Us
              </button>
            </nav>

            {/* Right Group: Search, Location Selector (Desktop/Tablet), Wishlist & Shopping Cart */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              {/* Desktop Search Input with Live Autocomplete */}
              <div className="relative hidden md:block">
                <div className="flex items-center bg-[#F7F4EB] rounded-xl px-2.5 py-1.5 border border-stone-200 focus-within:border-[#4E6E28]">
                  <Search className="w-3.5 h-3.5 text-stone-500 mr-1.5 shrink-0" />
                  <input
                    type="search"
                    aria-label="Search products"
                    value={searchQuery}
                    onFocus={() => setDesktopSearchFocused(true)}
                    onBlur={() => setTimeout(() => setDesktopSearchFocused(false), 180)}
                    onChange={(e) => handleSearchInputChange(e.target.value)}
                    placeholder="Search mehendi, amla, indigo..."
                    className="bg-transparent text-xs text-[#1E2418] placeholder:text-stone-400 focus:outline-none w-32 xl:w-44"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                      className="text-stone-400 hover:text-stone-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Desktop Search Autocomplete & Suggestions Dropdown */}
                {desktopSearchFocused && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-stone-200 shadow-2xl p-3.5 z-50 space-y-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                        Popular Search Suggestions
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {SEARCH_SUGGESTION_KEYWORDS.slice(0, 6).map((kw) => (
                          <button
                            key={kw.label}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => handleSelectSuggestion(kw.query)}
                            className="px-2 py-1 rounded-lg bg-[#F7F4EB] hover:bg-[#4E6E28] hover:text-white text-[11px] font-semibold text-[#1E2418] transition-colors"
                          >
                            {kw.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-stone-100 pt-2.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                        {searchQuery.trim()
                          ? `Matching Products (${autocompleteMatches.length})`
                          : 'Best-Selling Products'}
                      </p>
                      {autocompleteMatches.length === 0 ? (
                        <p className="text-xs text-stone-500 py-2">
                          No products match "{searchQuery}". Try "Mehendi", "Amla", or "Indigo".
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-60 overflow-y-auto">
                          {autocompleteMatches.map((prod) => (
                            <button
                              key={prod.id}
                              type="button"
                              aria-label={`View ${prod.name} (${prod.category}, Rs. ${prod.salePrice})`}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setDesktopSearchFocused(false);
                                onSelectProduct(prod);
                              }}
                              className="w-full flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-[#F7F4EB] text-left transition-colors"
                            >
                              <img
                                src={getThumbnailWebpUrl(prod.packImage)}
                                alt=""
                                aria-hidden="true"
                                width={40}
                                height={40}
                                loading="lazy"
                                className="w-10 h-10 rounded-lg object-cover bg-[#F7F4EB] border border-stone-200 shrink-0"
                              />
                              <span className="min-w-0 flex-1 block">
                                <span className="block text-xs font-bold text-[#1E2418] truncate">
                                  {prod.name}
                                </span>
                                <span className="block text-[11px] text-stone-500 truncate">
                                  {prod.category} · {prod.sizes.join(' / ')}
                                </span>
                              </span>
                              <span className="text-xs font-extrabold text-[#4E6E28] shrink-0 tabular-nums">
                                Rs. {prod.salePrice}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Desktop / Tablet Location Selector Pill */}
              <button
                type="button"
                onClick={() => setGeoPopoverOpen(!geoPopoverOpen)}
                aria-label="Select Nepal delivery location"
                className="hidden sm:inline-flex items-center gap-1 bg-[#F7F4EB] hover:bg-[#EFECE1] border border-stone-300/90 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-[#1E2418] transition-colors whitespace-nowrap shrink-0"
              >
                <MapPin className="w-3.5 h-3.5 text-[#4E6E28] shrink-0" />
                <span className="truncate max-w-[115px]">
                  {deliveryLocation ? `Deliver: ${deliveryLocation.city}` : 'Deliver to: Nepal'}
                </span>
                <ChevronDown className="w-3 h-3 text-stone-500 shrink-0" />
              </button>

              {/* Mobile Search Toggle Icon Button */}
              <button
                type="button"
                aria-label="Toggle product search"
                aria-expanded={mobileSearchOpen}
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                className="md:hidden inline-flex items-center justify-center w-10 h-10 hover:bg-[#F7F4EB] rounded-xl transition-colors text-[#1E2418]"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Wishlist Icon Button */}
              <button
                type="button"
                aria-label={`Wishlist (${wishlist.length} items)`}
                onClick={() => navigateToCatalog('All')}
                className="relative inline-flex items-center justify-center w-10 h-10 hover:bg-[#F7F4EB] rounded-xl transition-colors text-[#1E2418]"
              >
                <Heart className="w-4 h-4" />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 bg-[#4E6E28] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Shopping Cart Button */}
              <button
                type="button"
                aria-label={`Shopping Cart (${itemCount} items)`}
                onClick={() => setCartOpen(true)}
                className="relative h-10 px-2.5 sm:px-3.5 bg-[#4E6E28] hover:bg-[#3A531D] text-white rounded-xl transition-colors inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 shadow-2xs"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Cart</span>
                <span className="bg-white text-[#4E6E28] text-[11px] font-extrabold px-1.5 py-0.5 rounded-md tabular-nums">
                  {itemCount}
                </span>
              </button>
            </div>
          </div>

          {/* MOBILE TIER-2 BAR: Clearly Visible Location Selector + Quick Discovery Links (Zero overflow on 320px) */}
          <div className="lg:hidden flex items-center justify-between gap-2 py-1.5 border-t border-stone-100 text-xs">
            <button
              type="button"
              onClick={() => setGeoPopoverOpen(!geoPopoverOpen)}
              aria-label="Set Nepal delivery city"
              className="inline-flex items-center gap-1 bg-[#F7F4EB] hover:bg-[#EFECE1] border border-stone-200 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#1E2418] shrink-0"
            >
              <MapPin className="w-3 h-3 text-[#4E6E28] shrink-0" />
              <span className="truncate max-w-[110px]">
                {deliveryLocation ? deliveryLocation.city : 'Deliver: Nepal'}
              </span>
              <ChevronDown className="w-3 h-3 text-stone-500 shrink-0" />
            </button>

            <div className="flex items-center gap-3 overflow-x-auto py-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => navigateToCatalog('Best Sellers')}
                className="whitespace-nowrap shrink-0 text-[#1E2418] hover:text-[#4E6E28]"
              >
                Best Sellers
              </button>
              <button
                type="button"
                onClick={() => navigateToCatalog('Hair Care')}
                className="whitespace-nowrap shrink-0 text-[#1E2418] hover:text-[#4E6E28]"
              >
                Hair Care
              </button>
              <button
                type="button"
                onClick={() => navigateToCatalog('Skin Care')}
                className="whitespace-nowrap shrink-0 text-[#1E2418] hover:text-[#4E6E28]"
              >
                Skin Care
              </button>
              <button
                type="button"
                onClick={() => navigateToCatalog('Herbal Powders')}
                className="whitespace-nowrap shrink-0 text-[#1E2418] hover:text-[#4E6E28]"
              >
                Powders (100g)
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('bundle-builder')}
                className="whitespace-nowrap shrink-0 text-[#4E6E28] font-bold"
              >
                Bundles (-15%)
              </button>
            </div>
          </div>

          {/* Delivery Hub Popover */}
          {geoPopoverOpen && (
            <div
              role="region"
              aria-label="Nepal Express Delivery Location Selector"
              className="my-2 p-3.5 sm:p-4 rounded-2xl bg-[#F7F4EB] border border-stone-300 shadow-lg space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#4E6E28] flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Nepal Express Doorstep Delivery Hub</span>
                  </p>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Select your city or auto-detect your location for delivery ETA &amp; Cash on Delivery availability.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={geoLoading}
                    onClick={handleDetectGps}
                    className="inline-flex items-center gap-1.5 bg-[#4E6E28] hover:bg-[#3A531D] disabled:opacity-60 text-white text-xs font-bold px-3 py-2 rounded-xl transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>
                      {geoLoading ? 'Detecting...' : 'Auto-Detect City'}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="Close delivery selector"
                    onClick={() => setGeoPopoverOpen(false)}
                    className="p-1.5 rounded-lg hover:bg-stone-200 text-stone-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {deliveryLocation && (
                <div className="bg-white p-2.5 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#4E6E28] shrink-0" />
                    <div>
                      <span className="font-bold text-[#1E2418]">
                        {deliveryLocation.city}, {deliveryLocation.province}
                      </span>{' '}
                      <span className="text-[#4E6E28] font-semibold">
                        · {deliveryLocation.eta}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {geoMessage && (
                <p className="text-[11px] font-semibold text-[#4E6E28]">
                  {geoMessage}
                </p>
              )}

              <div>
                <p className="text-[11px] font-semibold text-stone-600 mb-1.5">
                  Select your Nepal Delivery Hub:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {NEPAL_DELIVERY_HUBS.map((hub) => {
                    const active = deliveryLocation?.city === hub.city;
                    return (
                      <button
                        key={hub.city}
                        type="button"
                        onClick={() => handleSelectHub(hub.city)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          active
                            ? 'bg-[#4E6E28] text-white border-[#4E6E28]'
                            : 'bg-white text-stone-700 border-stone-300 hover:border-[#4E6E28]'
                        }`}
                      >
                        {hub.city}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Mobile Search Drawer with Autocomplete & Suggestions */}
          {mobileSearchOpen && (
            <div className="md:hidden py-2.5 border-t border-stone-100 space-y-2.5">
              <div className="flex items-center bg-[#F7F4EB] rounded-xl px-3 py-2 border border-stone-300 focus-within:border-[#4E6E28]">
                <Search className="w-4 h-4 text-stone-500 mr-2 shrink-0" />
                <input
                  type="search"
                  aria-label="Search Sakshi Organic products"
                  value={searchQuery}
                  onChange={(e) => handleSearchInputChange(e.target.value)}
                  placeholder="Search organic mehendi, amla, indigo, multani..."
                  className="bg-transparent text-xs w-full focus:outline-none text-[#1E2418]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search query"
                    onClick={() => setSearchQuery('')}
                    className="text-stone-400 hover:text-stone-700 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Search Suggestion Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <span className="text-[10px] font-bold uppercase text-stone-400 shrink-0">
                  Try:
                </span>
                {SEARCH_SUGGESTION_KEYWORDS.map((kw) => (
                  <button
                    key={kw.label}
                    type="button"
                    onClick={() => {
                      handleSelectSuggestion(kw.query);
                      setMobileSearchOpen(false);
                    }}
                    className="px-2.5 py-1 rounded-full bg-[#F7F4EB] border border-stone-200 text-[11px] font-semibold text-[#1E2418] whitespace-nowrap shrink-0 hover:bg-[#4E6E28] hover:text-white transition-colors"
                  >
                    {kw.label}
                  </button>
                ))}
              </div>

              {/* Live Mobile Autocomplete Matches */}
              {searchQuery.trim() && (
                <div className="bg-[#F7F4EB] rounded-xl p-2 border border-stone-200 space-y-1.5 max-h-60 overflow-y-auto">
                  {autocompleteMatches.length === 0 ? (
                    <p className="text-xs text-stone-500 p-2">
                      No matching products found.
                    </p>
                  ) : (
                    autocompleteMatches.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        aria-label={`View ${prod.name} (Rs. ${prod.salePrice})`}
                        onClick={() => {
                          setMobileSearchOpen(false);
                          onSelectProduct(prod);
                        }}
                        className="w-full flex items-center gap-2.5 p-2 rounded-lg bg-white hover:bg-stone-50 text-left border border-stone-200/70"
                      >
                        <img
                          src={getThumbnailWebpUrl(prod.packImage)}
                          alt=""
                          aria-hidden="true"
                          width={36}
                          height={36}
                          loading="lazy"
                          className="w-9 h-9 rounded-lg object-cover shrink-0"
                        />
                        <span className="min-w-0 flex-1 block">
                          <span className="block text-xs font-bold text-[#1E2418] truncate">
                            {prod.name}
                          </span>
                          <span className="block text-[10px] text-stone-500 truncate">
                            {prod.sizes.join(' / ')}
                          </span>
                        </span>
                        <span className="text-xs font-extrabold text-[#4E6E28] shrink-0 tabular-nums">
                          Rs. {prod.salePrice}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* ACCESSIBLE MOBILE NAVIGATION DRAWER */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
          className="fixed inset-0 z-50 lg:hidden flex"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-2xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[85vw] max-w-[330px] bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div className="p-4 space-y-5">
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div className="flex items-center gap-2">
                  <img
                    src="/assets/sakshi-logo.svg"
                    alt="Sakshi Organic Mehendi"
                    width={108}
                    height={38}
                    className="h-9 w-auto object-contain"
                  />
                </div>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-9 h-9 rounded-xl bg-[#F7F4EB] flex items-center justify-center text-[#1E2418]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Delivery Location Quick Card */}
              <div className="bg-[#F7F4EB] p-3 rounded-xl border border-stone-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E6E28] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Deliver To</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setGeoPopoverOpen(true);
                    }}
                    className="text-[11px] font-bold text-[#4E6E28] underline"
                  >
                    Change City
                  </button>
                </div>
                <p className="text-xs font-semibold text-[#1E2418]">
                  {deliveryLocation
                    ? `${deliveryLocation.city} (${deliveryLocation.eta})`
                    : 'All Nepal Express Doorstep Delivery'}
                </p>
              </div>

              {/* Shop by Discovery Category */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 px-1">
                  Shop by Category
                </p>
                {[
                  { label: 'All 9 Sakshi Organic Products', cat: 'All' },
                  { label: 'Best Sellers (Top Rated)', cat: 'Best Sellers' },
                  { label: 'Hair Care (Mehendi & Herbs)', cat: 'Hair Care' },
                  { label: 'Skin Care (Multani Mitti & Wax)', cat: 'Skin Care' },
                  { label: 'Herbal Powders (100g Pure Packs)', cat: 'Herbal Powders' },
                  { label: 'Natural Beauty & Glow Rituals', cat: 'Natural Beauty' },
                  { label: '100% Organic Mehendi (400g & 50g)', cat: 'Organic Mehendi' },
                  { label: '100% Herbal Mehendi (400g & 50g)', cat: 'Herbal Mehendi' },
                ].map((item) => (
                  <button
                    key={item.cat}
                    type="button"
                    onClick={() => navigateToCatalog(item.cat)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-[#1E2418] hover:bg-[#F7F4EB] hover:text-[#4E6E28] transition-colors"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-4 h-4 text-stone-400" />
                  </button>
                ))}
              </div>

              {/* Store Sections */}
              <div className="space-y-1.5 border-t border-stone-200 pt-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 px-1">
                  Offers &amp; Brand Info
                </p>
                <button
                  type="button"
                  onClick={() => scrollToSection('bundle-builder')}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs font-bold bg-[#F7F4EB] text-[#4E6E28]"
                >
                  <span className="flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    <span>Build Your Bundle (Save 15%)</span>
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('b2b');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-[#1E2418] hover:bg-[#F7F4EB]"
                >
                  <span className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#4E6E28]" />
                    <span>Wholesale &amp; Salon Bulk Orders</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-stone-400" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('about');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-[#1E2418] hover:bg-[#F7F4EB]"
                >
                  <span className="flex items-center gap-2">
                    <Leaf className="w-4 h-4 text-[#4E6E28]" />
                    <span>About Sakshi Organic (Since 2006)</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-stone-400" />
                </button>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 bg-[#F7F4EB] border-t border-stone-200 text-xs space-y-1.5">
              <p className="font-bold text-[#1E2418] flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#4E6E28]" />
                <span>Customer Support Nepal:</span>
              </p>
              <p className="text-stone-600 font-medium">
                +977-9808302727 / +977-9828102717
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
