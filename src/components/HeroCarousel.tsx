import React, { useState, useEffect } from 'react';
import { ShoppingBag, ChevronLeft, ChevronRight, ShieldCheck, Truck } from 'lucide-react';
import { HERO_SLIDES } from '../data/seedData';
import { useStore } from '../store/useStore';
import {
  filterAndSortProducts,
  type Product,
  type HeroSlide,
} from '../utils/commerce';
import {
  upgradeToWebpUrl,
  getResponsiveSrcSet,
  getThumbnailWebpUrl,
} from '../utils/imageOptimization';

interface HeroCarouselProps {
  products: Product[];
  heroSlides?: HeroSlide[];
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  products,
  heroSlides,
}) => {
  const slides =
    Array.isArray(heroSlides) && heroSlides.length > 0 ? heroSlides : HERO_SLIDES;
  const [activeSlide, setActiveSlide] = useState(0);
  const { setCategory, addToCart } = useStore();

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const safeIndex = activeSlide < slides.length ? activeSlide : 0;
  const slide = slides[safeIndex];
  const isDark = slide.theme === 'maroon';

  const bgGradient =
    slide.theme === 'maroon'
      ? 'radial-gradient(circle at 70% 50%, #681824 0%, #4A0E17 70%, #2D070D 100%)'
      : slide.theme === 'sage'
      ? 'linear-gradient(120deg, #E6EFE0 0%, #F7F4EB 55%, #D4E3C5 100%)'
      : slide.theme === 'pistachio'
      ? 'linear-gradient(120deg, #DFECCF 0%, #F3F7EC 55%, #C8DBA8 100%)'
      : 'linear-gradient(120deg, #F7F4EB 0%, #EFECE1 55%, #E3DEC9 100%)';

  const matchingSlideProducts = filterAndSortProducts(
    products,
    slide.filterCategory,
    '',
    'popular'
  );
  const showcaseProduct = matchingSlideProducts[0] || products[0];

  const heroBgImg = upgradeToWebpUrl(slide.image);
  const heroPackImg = upgradeToWebpUrl(slide.packImage || showcaseProduct?.packImage);
  const heroResultImg = upgradeToWebpUrl(slide.resultImage || showcaseProduct?.resultImage);

  return (
    <section
      aria-label="Featured Campaigns"
      className="relative overflow-hidden border-b border-stone-200 min-h-[500px] lg:min-h-[530px] flex flex-col justify-between"
      style={{ background: bgGradient }}
    >
      {/* Layer 1: Clearly Visible Full-Bleed Studio Background Image (Optimized WebP + Responsive srcSet) */}
      <img
        src={heroBgImg}
        srcSet={getResponsiveSrcSet(heroBgImg)}
        sizes="(max-width: 768px) 400px, 800px"
        width={800}
        height={800}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover object-center pointer-events-none transition-all duration-700 ${
          isDark ? 'opacity-45 mix-blend-luminosity' : 'opacity-55'
        }`}
      />

      {/* Layer 2: Directional Scrim — Crisp Readability on Left, Rich Visible Imagery on Right */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDark
            ? 'linear-gradient(90deg, rgba(45,7,13,0.95) 0%, rgba(74,14,23,0.82) 45%, rgba(74,14,23,0.25) 100%)'
            : 'linear-gradient(90deg, rgba(247,244,235,0.95) 0%, rgba(247,244,235,0.82) 45%, rgba(247,244,235,0.18) 100%)',
        }}
      />

      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 sm:pt-10 sm:pb-8 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Consistent-Height Editorial Headlines, Offer CTA & Nepal Payment Trust Strip */}
          <div
            className={`lg:col-span-7 flex flex-col justify-center min-h-[320px] sm:min-h-[340px] space-y-3.5 ${
              isDark ? 'text-white' : 'text-[#1E2418]'
            }`}
          >
            <p
              className={`text-xs sm:text-sm font-semibold tracking-wide ${
                isDark ? 'text-[#D8A128]' : 'text-[#4E6E28]'
              }`}
            >
              {slide.kicker}
            </p>

            <p className="font-serif italic text-xl sm:text-2xl opacity-90">
              {slide.scriptTitle}
            </p>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] tracking-tight">
              <span className="block font-sans text-xs sm:text-sm font-bold tracking-wider uppercase mb-1.5 opacity-85">
                {slide.subtitle}
              </span>
              <span className={isDark ? 'text-[#D8A128]' : 'text-[#4E6E28]'}>
                {slide.mainTitle}
              </span>
            </h1>

            <p
              className={`text-sm sm:text-base max-w-xl leading-relaxed ${
                isDark ? 'text-stone-200' : 'text-stone-700'
              }`}
            >
              {slide.description}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2.5 sm:gap-4">
              <button
                type="button"
                onClick={() => {
                  setCategory(slide.filterCategory);
                  document
                    .getElementById('best-sellers')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-[#4E6E28] text-white border-2 border-[#4E6E28] hover:bg-[#3A531D] hover:border-[#3A531D] font-bold px-5 sm:px-7 py-3 sm:py-3.5 rounded-full inline-flex items-center justify-center gap-2 shadow-md transition-colors text-xs sm:text-sm whitespace-nowrap shrink-0"
              >
                <span>SHOP NOW</span>
                <ShoppingBag className="w-4 h-4" />
              </button>

              {showcaseProduct && (
                <button
                  type="button"
                  onClick={() =>
                    addToCart(
                      showcaseProduct,
                      showcaseProduct.shades[0],
                      showcaseProduct.sizes[0],
                      1
                    )
                  }
                  className={`px-4 sm:px-5 py-3 rounded-full border-2 font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 ${
                    isDark
                      ? 'bg-white/15 border-white/50 text-white hover:bg-white hover:text-[#1E2418]'
                      : 'bg-white/90 border-[#1E2418] text-[#1E2418] hover:bg-[#1E2418] hover:text-white'
                  }`}
                >
                  Quick Add ({showcaseProduct.sizes[0].replace(' Pack', '')}) — Rs.{' '}
                  {slide.offerPrice}
                </button>
              )}

              {/* Offer Price Callout */}
              <div
                className={`px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl border flex items-center gap-2 tabular-nums backdrop-blur-md ${
                  isDark
                    ? 'bg-white/15 border-white/30 text-white'
                    : 'bg-white/90 border-stone-300 text-[#1E2418]'
                }`}
              >
                <div className="text-[10px] sm:text-[11px] leading-tight">
                  <span className="block font-semibold opacity-75">Offer Price</span>
                  <span className="line-through opacity-65">
                    Rs. {slide.offerMrp}
                  </span>
                </div>
                <span
                  className={`text-base sm:text-xl font-extrabold ${
                    isDark ? 'text-[#D8A128]' : 'text-[#4E6E28]'
                  }`}
                >
                  Rs. {slide.offerPrice}
                </span>
              </div>
            </div>

            {/* Nepal Payment & Express Delivery Trust Signals Below Shop Now */}
            <div className="pt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span
                className={`inline-flex items-center gap-1 mr-1 ${
                  isDark ? 'text-stone-200' : 'text-stone-700'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#4E6E28] shrink-0" />
                <span>Instant Checkout:</span>
              </span>
              <span className="px-2 py-0.5 rounded bg-[#60BB46]/15 text-[#2E7D18] border border-[#60BB46]/40 font-bold">
                eSewa
              </span>
              <span className="px-2 py-0.5 rounded bg-[#5C2D91]/15 text-[#5C2D91] border border-[#5C2D91]/35 font-bold">
                Khalti
              </span>
              <span className="px-2 py-0.5 rounded bg-red-600/15 text-red-700 border border-red-600/35 font-bold">
                Fonepay
              </span>
              <span className="px-2 py-0.5 rounded bg-blue-600/15 text-blue-800 border border-blue-600/35 font-bold">
                ConnectIPS
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-900 border border-amber-600/40 font-bold inline-flex items-center gap-1">
                <Truck className="w-3 h-3" />
                <span>Cash on Delivery</span>
              </span>
            </div>
          </div>

          {/* Right Column: Overlapping Sculpted Product Group Showcase (No Boxed White Cards) */}
          <div className="lg:col-span-5 flex justify-center">
            {(heroPackImg || heroResultImg) && (
              <div className="relative w-full max-w-[430px] h-[340px] sm:h-[380px] flex items-center justify-center">
                {/* Ambient Botanical Halo Glow */}
                <div
                  aria-hidden="true"
                  className="absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full blur-2xl opacity-70 pointer-events-none"
                  style={{
                    background: isDark
                      ? 'radial-gradient(circle, rgba(216,161,40,0.45) 0%, transparent 70%)'
                      : 'radial-gradient(circle, rgba(78,110,40,0.32) 0%, transparent 70%)',
                  }}
                />

                {/* Semi-Visible Angled Studio Backdrop Frame */}
                <img
                  src={getThumbnailWebpUrl(heroResultImg || heroPackImg)}
                  srcSet={getResponsiveSrcSet(heroResultImg || heroPackImg)}
                  sizes="(max-width: 640px) 240px, 272px"
                  width={272}
                  height={272}
                  loading="eager"
                  decoding="async"
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute right-1 top-2 w-60 h-60 sm:w-68 sm:h-68 object-cover rounded-3xl opacity-65 rotate-6 shadow-xl ring-1 ring-white/50 pointer-events-none"
                />

                {/* Main Full-Bleed Studio Product Showcase (LCP Element — Eager + High Fetch Priority) */}
                {heroPackImg && (
                  <img
                    src={heroPackImg}
                    srcSet={getResponsiveSrcSet(heroPackImg)}
                    sizes="(max-width: 640px) 256px, 304px"
                    width={304}
                    height={304}
                    loading="eager"
                    fetchPriority="high"
                    decoding="sync"
                    alt={showcaseProduct?.name || slide.mainTitle}
                    referrerPolicy="no-referrer"
                    className="relative z-10 w-64 h-64 sm:w-76 sm:h-76 object-cover rounded-3xl shadow-2xl ring-2 ring-white/85 transition-transform duration-500 hover:scale-[1.03]"
                  />
                )}

                {/* Overlapping Companion Product Group Shot (Bottom-Left Overlap) */}
                {heroResultImg && (
                  <div className="absolute -bottom-2 left-1 sm:left-2 z-20 group">
                    <img
                      src={getThumbnailWebpUrl(heroResultImg)}
                      srcSet={getResponsiveSrcSet(heroResultImg)}
                      sizes="128px"
                      width={128}
                      height={128}
                      loading="eager"
                      decoding="async"
                      alt={`${showcaseProduct?.name || slide.mainTitle} companion pack`}
                      referrerPolicy="no-referrer"
                      className="w-28 h-28 sm:w-32 sm:h-32 object-cover rounded-2xl shadow-2xl ring-2 ring-white -rotate-3 transition-transform duration-300 group-hover:rotate-0 group-hover:scale-105"
                    />
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#4E6E28] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-md">
                      {slide.subtitle.includes('400g') ? '400g & 50g Packs' : '100% Pure Organic'}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Left / Right Slide Controls */}
      <button
        type="button"
        onClick={() =>
          setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)
        }
        aria-label="Previous hero slide"
        className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white text-[#1E2418] p-2.5 rounded-full shadow-md transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
        aria-label="Next hero slide"
        className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white text-[#1E2418] p-2.5 rounded-full shadow-md transition-colors"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Slide Dots & Mobile Prev/Next Controls */}
      <div
        role="tablist"
        aria-label="Hero slide indicators"
        className="relative z-20 pb-3.5 pt-1 flex items-center justify-center gap-3"
      >
        <button
          type="button"
          onClick={() =>
            setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)
          }
          aria-label="Previous slide"
          className="md:hidden bg-white/90 text-[#1E2418] p-1.5 rounded-full shadow-xs"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={idx === safeIndex}
              aria-label={`Slide ${idx + 1}: ${s.mainTitle}`}
              onClick={() => setActiveSlide(idx)}
              className={`h-2.5 rounded-full transition-all ${
                idx === safeIndex
                  ? 'w-8 bg-[#4E6E28]'
                  : isDark
                  ? 'w-2.5 bg-white/50 hover:bg-white/80'
                  : 'w-2.5 bg-stone-400/60 hover:bg-stone-600'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
          aria-label="Next slide"
          className="md:hidden bg-white/90 text-[#1E2418] p-1.5 rounded-full shadow-xs"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
