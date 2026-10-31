import React, { useState } from 'react';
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
} from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  HAIR_CARE_CATEGORIES,
  SKIN_CARE_CATEGORIES,
} from '../data/seedData';
import {
  calculateCartTotals,
  NEPAL_DELIVERY_HUBS,
  sanitizeUserInput,
  type Product,
} from '../utils/commerce';
import {
  detectBrowserGeolocation,
  selectPresetNepalHub,
} from '../utils/geoClient';
import { isSecretAdminTriggerQuery } from '../utils/merchantCms';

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
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [geoPopoverOpen, setGeoPopoverOpen] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoMessage, setGeoMessage] = useState('');

  const {
    cart,
    wishlist,
    discountPercent,
    searchQuery,
    deliveryLocation,
    setCartOpen,
    addToCart,
    setCategory,
    setSearchQuery,
    setDeliveryLocation,
  } = useStore();

  const { itemCount } = calculateCartTotals(cart, discountPercent);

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
    setTimeout(() => {
      document.getElementById('best-sellers')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const scrollToSection = (sectionId: string) => {
    setActiveView('home');
    setMegaMenuOpen(false);
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const featuredMenuProducts = [
    products.find((p) => p.slug === 'sakshi-organic-mehendi') || products[0],
    products.find((p) => p.slug === 'sakshi-herbal-mehendi') || products[1],
    products.find((p) => p.slug === 'sakshi-multani-mitti-powder-100g') || products[5],
  ].filter(Boolean) as Product[];

  return (
    <>
      {/* SLIM TOP ANNOUNCEMENT BAR (Scrolls away naturally so sticky header stays ultra-compact) */}
      <div className="bg-[#4E6E28] text-white text-xs py-1.5 px-4 text-center font-medium tracking-wide">
        <span>No.1 Brand in Nepal Since 2006 · Use code </span>
        <strong className="underline font-bold">FIRST10</strong>
        <span> for 10% OFF · Free Nepal-Wide Delivery Above Rs. 1,000 · eSewa, Khalti, Fonepay &amp; COD</span>
      </div>

      {/* COMPACT SINGLE-ROW STICKY HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 h-16">
            {/* Zone 1: Compact Brand Logo */}
            <button
              type="button"
              onClick={() => {
                setActiveView('home');
                setCategory('All');
              }}
              aria-label="Sakshi Mehendi Home"
              className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4E6E28] rounded-lg"
            >
              <img
                src="/assets/sakshi-logo.svg"
                alt="Sakshi Mehendi — No.1 Brand in Nepal Since 2006"
                referrerPolicy="no-referrer"
                className="h-11 sm:h-12 w-auto object-contain shrink-0 transition-transform duration-200 hover:scale-105"
              />
            </button>

            {/* Zone 2: Single-Row Primary Navigation Links */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-5 xl:gap-6 text-xs xl:text-sm font-medium"
            >
              <button
                type="button"
                onClick={() => {
                  setActiveView('home');
                  setCategory('All');
                }}
                className={`hover:text-[#4E6E28] transition-colors whitespace-nowrap shrink-0 py-1 ${
                  activeView === 'home' ? 'text-[#4E6E28] font-semibold' : 'text-[#1E2418]'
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
                              onClick={() => {
                                setMegaMenuOpen(false);
                                onSelectProduct(prod);
                              }}
                              className="w-full flex justify-center focus:outline-none"
                            >
                              <img
                                src={prod.packImage}
                                alt={prod.name}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="h-24 w-24 object-cover mb-2 rounded-xl shadow-xs border border-white"
                              />
                            </button>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#4E6E28]">
                              {prod.category}
                            </span>
                            <p className="font-semibold text-xs line-clamp-1 text-[#1E2418] mt-0.5">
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
                onClick={() => scrollToSection('bundle-builder')}
                className="hover:text-[#4E6E28] transition-colors whitespace-nowrap shrink-0 py-1 text-[#4E6E28] font-semibold"
              >
                Build a Bundle (Save 15%)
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

            {/* Zone 3: Compact Search, Delivery Hub Pin, Wishlist & Cart */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Compact Search Input */}
              <div className="hidden md:flex items-center bg-[#F7F4EB] rounded-lg px-2.5 py-1.5 border border-stone-200 focus-within:border-[#4E6E28]">
                <Search className="w-3.5 h-3.5 text-stone-500 mr-1.5 shrink-0" />
                <input
                  type="search"
                  aria-label="Search products"
                  value={searchQuery}
                  onChange={(e) => {
                    const cleaned = sanitizeUserInput(e.target.value, 120);
                    if (isSecretAdminTriggerQuery(cleaned)) {
                      setSearchQuery('');
                      setActiveView('admin');
                      return;
                    }
                    setSearchQuery(cleaned);
                    if (activeView !== 'home') setActiveView('home');
                  }}
                  placeholder="Search mehendi, amla..."
                  className="bg-transparent text-xs text-[#1E2418] placeholder:text-stone-400 focus:outline-none w-28 xl:w-36"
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

              {/* Compact Delivery Hub Selector */}
              <button
                type="button"
                onClick={() => setGeoPopoverOpen(!geoPopoverOpen)}
                aria-label="Set delivery geolocation"
                className="inline-flex items-center gap-1 bg-[#F7F4EB] hover:bg-[#EFECE1] border border-stone-300/90 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#1E2418] transition-colors whitespace-nowrap shrink-0"
              >
                <MapPin className="w-3.5 h-3.5 text-[#4E6E28] shrink-0" />
                <span className="truncate max-w-[96px] sm:max-w-[125px]">
                  {deliveryLocation ? deliveryLocation.city : 'Deliver to: Nepal'}
                </span>
              </button>

              <button
                type="button"
                aria-label="Toggle search bar"
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                className="md:hidden p-2 hover:bg-[#F7F4EB] rounded-lg transition-colors"
              >
                <Search className="w-4 h-4 text-[#1E2418]" />
              </button>

              <button
                type="button"
                aria-label={`Wishlist (${wishlist.length} items)`}
                onClick={() => navigateToCatalog('All')}
                className="relative p-2 hover:bg-[#F7F4EB] rounded-lg transition-colors"
              >
                <Heart className="w-4 h-4 text-[#1E2418]" />
                {wishlist.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-[#4E6E28] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                aria-label={`Shopping Cart (${itemCount} items)`}
                onClick={() => setCartOpen(true)}
                className="relative px-3 py-1.5 bg-[#4E6E28] hover:bg-[#3A531D] text-white rounded-lg transition-colors inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cart</span>
                <span className="bg-white text-[#4E6E28] text-[11px] font-bold px-1.5 rounded tabular-nums">
                  {itemCount}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Quick Navigation Strip (Only visible on <lg viewports) */}
          <div className="lg:hidden flex items-center gap-4 py-1.5 border-t border-stone-100 text-xs font-medium overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                setActiveView('home');
                setCategory('All');
              }}
              className="whitespace-nowrap shrink-0 text-[#1E2418] hover:text-[#4E6E28]"
            >
              Home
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
              onClick={() => scrollToSection('bundle-builder')}
              className="whitespace-nowrap shrink-0 text-[#4E6E28] font-semibold"
            >
              Build Bundle (-15%)
            </button>
            <button
              type="button"
              onClick={() => setActiveView('b2b')}
              className="whitespace-nowrap shrink-0 text-[#1E2418] hover:text-[#4E6E28]"
            >
              Wholesale
            </button>
            <button
              type="button"
              onClick={() => setActiveView('about')}
              className="whitespace-nowrap shrink-0 text-[#1E2418] hover:text-[#4E6E28]"
            >
              About Us
            </button>
          </div>

          {/* Delivery Hub Popover */}
          {geoPopoverOpen && (
            <div
              role="region"
              aria-label="Nepal Express Delivery Location Selector"
              className="mb-3 p-4 rounded-2xl bg-[#F7F4EB] border border-stone-300 shadow-lg space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#4E6E28] flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Nepal Express Doorstep Delivery Hub</span>
                  </p>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Select your city or detect your location for accurate delivery ETA &amp; Cash on Delivery availability.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={geoLoading}
                    onClick={handleDetectGps}
                    className="inline-flex items-center gap-1.5 bg-[#4E6E28] hover:bg-[#3A531D] disabled:opacity-60 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>
                      {geoLoading ? 'Detecting...' : 'Auto-Detect My City'}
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
                <div className="bg-white p-3 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs">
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

          {/* Mobile Search Bar */}
          {mobileSearchOpen && (
            <div className="md:hidden pb-2.5">
              <div className="flex items-center bg-[#F7F4EB] rounded-lg px-3 py-1.5 border border-stone-200">
                <Search className="w-4 h-4 text-stone-500 mr-2 shrink-0" />
                <input
                  type="search"
                  aria-label="Search Sakshi Mehendi products"
                  value={searchQuery}
                  onChange={(e) => {
                    const cleaned = sanitizeUserInput(e.target.value, 120);
                    if (isSecretAdminTriggerQuery(cleaned)) {
                      setSearchQuery('');
                      setMobileSearchOpen(false);
                      setActiveView('admin');
                      return;
                    }
                    setSearchQuery(cleaned);
                    if (activeView !== 'home') setActiveView('home');
                  }}
                  placeholder="Search organic mehendi, herbal mehendi, amla, indigo..."
                  className="bg-transparent text-xs w-full focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
};
