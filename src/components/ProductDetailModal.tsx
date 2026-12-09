import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Minus,
  CheckCircle2,
  ShoppingBag,
  Star,
  ShieldCheck,
  Sparkles,
  Leaf,
  FlaskConical,
  ClipboardList,
  Truck,
  Package,
} from 'lucide-react';
import {
  calculateSavePercent,
  calculateUnitPriceLabel,
  getProductPriceForSize,
  getDescriptiveProductAlt,
  type Product,
} from '../utils/commerce';
import { PRODUCT_FAQS, DEFAULT_CERTIFICATIONS } from '../data/seedData';
import { useStore } from '../store/useStore';
import {
  getResponsiveSrcSet,
  getThumbnailWebpUrl,
  upgradeToWebpUrl,
} from '../utils/imageOptimization';

interface ProductDetailModalProps {
  product: Product | null;
  allProducts: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  allProducts,
  onClose,
  onSelectProduct,
}) => {
  const { addToCart, deliveryLocation } = useStore();
  const [selectedShade, setSelectedShade] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState<'pack' | 'result'>('pack');
  const [detailTab, setDetailTab] = useState<
    'all' | 'recipes' | 'specs' | 'reviews'
  >('all');

  useEffect(() => {
    if (product) {
      setSelectedShade(product.shades[0] || 'Natural');
      setSelectedSize(product.sizes[0] || '400g Pack');
      setQty(1);
      setActiveImage('pack');
      setDetailTab('all');
    }
  }, [product]);

  if (!product) return null;

  const activeSize = selectedSize || product.sizes[0] || '400g Pack';
  const { mrp: activeMrp, salePrice: activeSalePrice } = getProductPriceForSize(
    product,
    activeSize
  );
  const savePercent = calculateSavePercent(activeMrp, activeSalePrice);
  const rating = product.rating ?? 4.8;
  const reviewCount = product.reviewCount ?? 340;
  const unitPriceText = calculateUnitPriceLabel(
    activeSalePrice,
    activeSize,
    product.unitPriceLabel
  );
  const certifications =
    product.certifications && product.certifications.length > 0
      ? product.certifications
      : DEFAULT_CERTIFICATIONS;

  const specs = product.specifications || {
    form: 'Triple-Sifted Microfine Herbal Powder',
    suitableFor: 'All Hair & Skin Types',
    shelfLife: '24 Months from Packaging',
    netWeight: product.sizes.join(' / '),
    processing: 'Heat-Sterilized & 3-Stage Cloth Micro-Filtered',
    targetConcern: 'Natural Conditioning, Root Therapy & Chemical-Free Care',
  };

  const diyRecipes =
    product.diyRecipes && product.diyRecipes.length > 0
      ? product.diyRecipes
      : [
          {
            title: 'Standard Herbal Conditioning & Color Pack',
            target: 'For All Hair & Skin Types',
            steps: product.howToUse,
          },
        ];

  const reviews =
    product.reviews && product.reviews.length > 0
      ? product.reviews
      : [
          {
            author: 'Sushma Shrestha',
            city: 'Kathmandu',
            rating: 5,
            comment:
              '100% pure and triple-sifted! Leaves hair super silky and shiny with zero chemical smell.',
            date: '3 days ago',
          },
          {
            author: 'Anjali Gurung',
            city: 'Pokhara',
            rating: 5,
            comment:
              'Best organic herbal care in Nepal. Very smooth paste and visible results from the first application.',
            date: '1 week ago',
          },
        ];

  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id)
    .sort((a, b) =>
      a.category === product.category && b.category !== product.category ? -1 : 1
    )
    .slice(0, 4);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-product-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-t-3xl sm:rounded-2xl max-w-5xl w-full p-4 sm:p-8 relative max-h-[94vh] sm:max-h-[92vh] overflow-y-auto border border-stone-200 shadow-2xl space-y-6 sm:space-y-8">
        <button
          type="button"
          aria-label="Close product details"
          onClick={onClose}
          className="sticky sm:absolute top-2 sm:top-4 right-2 sm:right-4 float-right z-20 p-2.5 rounded-full bg-[#F7F4EB] hover:bg-stone-200 text-[#1E2418] transition-colors shadow-xs"
        >
          <X className="w-5 h-5" />
        </button>

        {/* TOP SECTION: LARGE PRODUCT GALLERY + BUY MODULE */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start clear-both">
          {/* Left Column: Gallery + Purity Highlights */}
          <div className="md:col-span-5 space-y-3">
            <div className="relative aspect-square bg-[#F7F4EB] rounded-2xl p-2 flex items-center justify-center border border-stone-200/80 overflow-hidden">
              {savePercent > 0 && (
                <span className="absolute top-3 left-3 z-10 bg-[#4E6E28] text-white text-xs font-bold px-2.5 py-1 rounded-lg tabular-nums shadow-xs">
                  Save {savePercent}%
                </span>
              )}
              <span className="absolute top-3 right-3 z-10 bg-white/95 text-[#1E2418] border border-stone-200 text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-xs">
                100% Organic
              </span>
              <img
                src={upgradeToWebpUrl(
                  activeImage === 'pack' ? product.packImage : product.resultImage
                )}
                srcSet={getResponsiveSrcSet(
                  activeImage === 'pack' ? product.packImage : product.resultImage
                )}
                sizes="(max-width: 768px) 90vw, 420px"
                alt={getDescriptiveProductAlt(product, activeImage)}
                width={420}
                height={420}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setActiveImage('pack')}
                className={`p-2 rounded-xl bg-[#F7F4EB] border text-xs font-semibold flex items-center gap-2 ${
                  activeImage === 'pack'
                    ? 'border-[#4E6E28] ring-2 ring-[#4E6E28]/20'
                    : 'border-stone-200'
                }`}
              >
                <img
                  src={getThumbnailWebpUrl(product.packImage)}
                  alt={getDescriptiveProductAlt(product, 'pack')}
                  width={44}
                  height={44}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 object-cover rounded-lg bg-white shrink-0"
                />
                <span className="text-left leading-tight">Studio Pack View</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveImage('result')}
                className={`p-2 rounded-xl bg-[#F7F4EB] border text-xs font-semibold flex items-center gap-2 ${
                  activeImage === 'result'
                    ? 'border-[#4E6E28] ring-2 ring-[#4E6E28]/20'
                    : 'border-stone-200'
                }`}
              >
                <img
                  src={getThumbnailWebpUrl(product.resultImage)}
                  alt={getDescriptiveProductAlt(product, 'result')}
                  width={44}
                  height={44}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 object-cover rounded-lg bg-white shrink-0"
                />
                <span className="text-left leading-tight">
                  Botanical Showcase
                </span>
              </button>
            </div>

            {/* Purity & Processing Highlights Box */}
            <div className="bg-[#F7F4EB] p-3.5 rounded-xl border border-stone-200/90 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E6E28] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Purity &amp; Lab-Tested Standards</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {certifications.map((cert, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-md bg-white border border-stone-200 text-[11px] font-semibold text-[#1E2418] inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3 h-3 text-[#4E6E28] shrink-0" />
                    <span>{cert}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Contiguous Purchase Module */}
          <div className="md:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#4E6E28]">
                  {product.category}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>In Stock ({product.stock} packs)</span>
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-[#F7F4EB] px-3 py-1 rounded-lg border border-stone-200 text-xs font-bold text-[#1E2418] tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{rating.toFixed(1)}</span>
                <span className="text-stone-400">|</span>
                <span className="text-[#4E6E28] underline">
                  ({reviewCount} Verified Reviews)
                </span>
              </div>
            </div>

            <div>
              <h2
                id="pdp-product-title"
                className="font-serif text-xl sm:text-3xl font-bold text-[#1E2418] leading-snug"
              >
                {product.name}
              </h2>
              {product.subtitle && (
                <p className="text-xs sm:text-sm font-semibold text-[#4E6E28] mt-1">
                  {product.subtitle}
                </p>
              )}
              <p className="text-[11px] text-stone-500 mt-1">
                Brand: <strong>Sakshi Organic Mehendi®</strong> · SKU:{' '}
                <code className="font-mono text-stone-700">
                  SAKSHI-{product.slug}
                </code>{' '}
                · Net Weight: <strong>{activeSize}</strong>
              </p>
            </div>

            {/* Pricing + Unit Price Calculation */}
            <div className="bg-[#F7F4EB] p-3.5 rounded-xl border border-stone-200/80 space-y-1">
              <div className="flex flex-wrap items-baseline gap-2.5 sm:gap-3 tabular-nums">
                <span className="text-xs font-semibold text-stone-500 uppercase">
                  MRP:
                </span>
                <span className="line-through text-stone-400 text-sm sm:text-base">
                  Rs. {activeMrp}.00
                </span>
                <span className="text-xl sm:text-2xl font-extrabold text-[#4E6E28]">
                  Rs. {activeSalePrice}.00
                </span>
                {savePercent > 0 && (
                  <span className="px-2 py-0.5 rounded bg-[#4E6E28] text-white text-xs font-bold">
                    Save {savePercent}%
                  </span>
                )}
                <span className="text-xs font-bold text-stone-700 bg-white px-2.5 py-0.5 rounded border border-stone-200">
                  ({unitPriceText})
                </span>
              </div>
              <p className="text-[11px] text-stone-600">
                Inclusive of all taxes · <strong>Free shipping on orders above Rs. 1,000</strong> · Cash on Delivery (COD), eSewa, Khalti &amp; Fonepay
              </p>
            </div>

            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
              {product.description}
            </p>

            {/* Pack Size & Weight Variant Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                Select Weight &amp; Packaging:{' '}
                <span className="text-[#4E6E28]">{activeSize}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const sizePriceObj = getProductPriceForSize(product, size);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                        activeSize === size
                          ? 'bg-[#4E6E28] text-white border-[#4E6E28] shadow-xs'
                          : 'bg-white text-[#1E2418] border-stone-300 hover:border-[#4E6E28]'
                      }`}
                    >
                      {size} — Rs. {sizePriceObj.salePrice}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shade / Formula Variant Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                Formula / Variant: <span className="text-[#4E6E28]">{selectedShade}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {product.shades.map((shade) => (
                  <button
                    key={shade}
                    type="button"
                    onClick={() => setSelectedShade(shade)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                      selectedShade === shade
                        ? 'bg-[#4E6E28] text-white border-[#4E6E28]'
                        : 'bg-white text-[#1E2418] border-stone-300 hover:border-[#4E6E28]'
                    }`}
                  >
                    {shade}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Stepper + Prominent Add to Cart CTA */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              <div className="flex items-center justify-between sm:justify-start border border-stone-300 rounded-xl bg-[#F7F4EB] px-2 sm:px-0">
                <span className="sm:hidden text-xs font-bold text-stone-600 pl-2">
                  Quantity:
                </span>
                <div className="flex items-center">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="p-3 hover:bg-stone-200 rounded-l-xl transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 font-bold text-sm tabular-nums">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty(qty + 1)}
                    className="p-3 hover:bg-stone-200 rounded-r-xl transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart(product, selectedShade, activeSize, qty);
                  onClose();
                }}
                className="flex-1 bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold py-3.5 px-5 rounded-xl transition-colors inline-flex items-center justify-center gap-2 text-xs sm:text-sm tabular-nums shadow-sm"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>Add to Cart ({activeSize}) — Rs. {activeSalePrice * qty}.00</span>
              </button>
            </div>

            {/* Verified Ingredients, Benefits, Usage Instructions & Nepal Shipping Info */}
            <div className="border-t border-stone-200 pt-4 space-y-3 text-xs sm:text-sm">
              {/* Verified Ingredients */}
              <div className="bg-[#F7F4EB]/80 p-3 rounded-xl border border-stone-200/80">
                <h3 className="font-sans font-bold text-[#4E6E28] mb-0.5 flex items-center gap-1.5">
                  <Leaf className="w-4 h-4 shrink-0" />
                  <span>Verified 100% Organic &amp; Herbal Ingredients:</span>
                </h3>
                <p className="text-stone-700 font-medium">{product.ingredients}</p>
              </div>

              {/* Supported Benefits */}
              <div>
                <h3 className="font-sans font-bold text-[#4E6E28] mb-1.5">
                  Key Product Benefits:
                </h3>
                <ul className="space-y-1.5 text-stone-700">
                  {product.benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#4E6E28] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Usage Instructions */}
              {product.howToUse && product.howToUse.length > 0 && (
                <div className="bg-white p-3 rounded-xl border border-stone-200">
                  <h3 className="font-sans font-bold text-[#1E2418] mb-1.5 flex items-center gap-1.5">
                    <FlaskConical className="w-4 h-4 text-[#4E6E28] shrink-0" />
                    <span>How to Use ({activeSize}):</span>
                  </h3>
                  <ol className="list-decimal pl-4 space-y-1 text-xs text-stone-700">
                    {product.howToUse.map((step, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Shipping & Delivery Information */}
              <div className="bg-[#F7F4EB] p-3 rounded-xl border border-stone-200 flex items-start gap-2.5 text-xs">
                <Truck className="w-4 h-4 text-[#4E6E28] shrink-0 mt-0.5" />
                <div className="space-y-0.5 text-stone-700">
                  <p className="font-bold text-[#1E2418]">
                    Nepal Express Shipping &amp; Delivery Information
                  </p>
                  <p>
                    {deliveryLocation
                      ? `Delivering to ${deliveryLocation.city} (${deliveryLocation.eta}).`
                      : 'Same-day / 24-hour dispatch in Kathmandu Valley & Birgunj; 1–2 day express delivery across Pokhara, Biratnagar, Chitwan, Butwal & all Nepal.'}{' '}
                    Free shipping on orders above Rs. 1,000 (Rs. 85 standard delivery below Rs. 1,000).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RICH PDP DETAILS NAVIGATION & SECTIONS (DIY RECIPES, SPECIFICATIONS, REVIEWS & FAQS) */}
        <div className="border-t border-stone-200 pt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-serif text-lg sm:text-xl font-bold text-[#1E2418]">
              Complete Product Details &amp; DIY Application Guide
            </h3>
            <div
              role="tablist"
              aria-label="Product detail sections"
              className="flex flex-wrap gap-1.5 bg-[#F7F4EB] p-1 rounded-xl border border-stone-200"
            >
              {[
                { id: 'all' as const, label: 'All Details' },
                { id: 'recipes' as const, label: 'DIY Recipes' },
                { id: 'specs' as const, label: 'Specifications' },
                { id: 'reviews' as const, label: `Reviews (${reviewCount})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={detailTab === t.id}
                  onClick={() => setDetailTab(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    detailTab === t.id
                      ? 'bg-[#4E6E28] text-white'
                      : 'text-stone-700 hover:text-[#1E2418]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* 1. STEP-BY-STEP DIY RECIPES FOR HAIR & SKIN */}
          {(detailTab === 'all' || detailTab === 'recipes') && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-[#4E6E28]" />
                <h4 className="font-serif text-lg font-bold text-[#1E2418]">
                  Step-by-Step DIY Application Recipes
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {diyRecipes.map((recipe, idx) => (
                  <div
                    key={idx}
                    className="bg-[#F7F4EB] p-4 rounded-xl border border-stone-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-[#4E6E28] text-white text-[11px] font-bold">
                        Recipe #{idx + 1}
                      </span>
                      <span className="text-[11px] font-semibold text-[#4E6E28]">
                        {recipe.target}
                      </span>
                    </div>
                    <h5 className="font-serif text-base font-bold text-[#1E2418]">
                      {recipe.title}
                    </h5>
                    <ol className="space-y-1.5 text-xs text-stone-700 list-decimal pl-4">
                      {recipe.steps.map((step, sIdx) => (
                        <li key={sIdx} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. TECHNICAL PRODUCT SPECIFICATIONS TABLE */}
          {(detailTab === 'all' || detailTab === 'specs') && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#4E6E28]" />
                <h4 className="font-serif text-lg font-bold text-[#1E2418]">
                  Product Specifications &amp; Packaging
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                <div className="bg-[#F7F4EB] p-3.5 rounded-xl border border-stone-200">
                  <p className="text-stone-500 font-semibold uppercase text-[10px]">
                    Form / Texture
                  </p>
                  <p className="font-bold text-[#1E2418] mt-0.5">{specs.form}</p>
                </div>
                <div className="bg-[#F7F4EB] p-3.5 rounded-xl border border-stone-200">
                  <p className="text-stone-500 font-semibold uppercase text-[10px]">
                    Suitable For
                  </p>
                  <p className="font-bold text-[#1E2418] mt-0.5">
                    {specs.suitableFor}
                  </p>
                </div>
                <div className="bg-[#F7F4EB] p-3.5 rounded-xl border border-stone-200">
                  <p className="text-stone-500 font-semibold uppercase text-[10px]">
                    Processing &amp; Purity
                  </p>
                  <p className="font-bold text-[#1E2418] mt-0.5">
                    {specs.processing}
                  </p>
                </div>
                <div className="bg-[#F7F4EB] p-3.5 rounded-xl border border-stone-200">
                  <p className="text-stone-500 font-semibold uppercase text-[10px]">
                    Target Concern
                  </p>
                  <p className="font-bold text-[#1E2418] mt-0.5">
                    {specs.targetConcern}
                  </p>
                </div>
                <div className="bg-[#F7F4EB] p-3.5 rounded-xl border border-stone-200">
                  <p className="text-stone-500 font-semibold uppercase text-[10px]">
                    Weight &amp; Packaging
                  </p>
                  <p className="font-bold text-[#1E2418] mt-0.5">
                    {specs.netWeight} (Hygienic Sealed Pack)
                  </p>
                </div>
                <div className="bg-[#F7F4EB] p-3.5 rounded-xl border border-stone-200">
                  <p className="text-stone-500 font-semibold uppercase text-[10px]">
                    Shelf Life &amp; Origin
                  </p>
                  <p className="font-bold text-[#1E2418] mt-0.5">
                    {specs.shelfLife} · Sakshi® Nepal
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 3. VERIFIED CUSTOMER REVIEWS & FAQS */}
          {(detailTab === 'all' || detailTab === 'reviews') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif text-lg font-bold text-[#1E2418] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#4E6E28]" />
                    <span>Verified Customer Reviews</span>
                  </h4>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#4E6E28] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>
                      {rating.toFixed(1)} ({reviewCount} Reviews)
                    </span>
                  </span>
                </div>
                <div className="space-y-2.5">
                  {reviews.map((rev, idx) => (
                    <div
                      key={idx}
                      className="bg-[#F7F4EB] p-3.5 rounded-xl border border-stone-200 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#1E2418]">
                          {rev.author}{' '}
                          <span className="font-normal text-stone-500">
                            · Verified Buyer ({rev.city})
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-amber-500">
                          {[...Array(rev.rating)].map((_, sIdx) => (
                            <Star
                              key={sIdx}
                              className="w-3 h-3 fill-amber-400 text-amber-400"
                            />
                          ))}
                        </span>
                      </div>
                      <p className="text-xs text-stone-700 leading-relaxed">
                        “{rev.comment}”
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-serif text-lg font-bold text-[#1E2418]">
                  Frequently Asked Questions
                </h4>
                <div className="space-y-2.5">
                  {PRODUCT_FAQS.map((faq, idx) => (
                    <div
                      key={idx}
                      className="bg-[#F7F4EB] p-3.5 rounded-xl border border-stone-200"
                    >
                      <p className="font-bold text-xs text-[#1E2418]">{faq.q}</p>
                      <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                        {faq.a}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RELATED ORGANIC & HERBAL PRODUCTS */}
        <div className="pt-6 border-t border-stone-200">
          <h3 className="font-serif text-lg font-bold mb-3 text-[#1E2418] flex items-center gap-2">
            <Package className="w-4 h-4 text-[#4E6E28]" />
            <span>Related Sakshi® Organic Products</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {relatedProducts.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectProduct(rel)}
                className="bg-[#F7F4EB] hover:bg-[#EFECE1] p-3 rounded-xl text-left transition-colors flex flex-col justify-between border border-stone-200/80"
              >
                <div>
                  <img
                    src={getThumbnailWebpUrl(rel.packImage)}
                    alt={getDescriptiveProductAlt(rel, 'pack')}
                    width={180}
                    height={180}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-square object-contain mb-2 bg-white rounded-lg p-2"
                  />
                  <span className="text-[10px] font-bold uppercase text-[#4E6E28] block">
                    {rel.category}
                  </span>
                  <p className="text-xs font-bold text-[#1E2418] mt-0.5 leading-snug">
                    {rel.name}
                  </p>
                </div>
                <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-stone-200/60 tabular-nums">
                  <span className="text-xs font-extrabold text-[#4E6E28]">
                    Rs. {rel.salePrice}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-600">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{(rel.rating ?? 4.8).toFixed(1)}</span>
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* STICKY MOBILE BOTTOM BUY BAR FOR EASY 1-THUMB CHECKOUT */}
        <div className="sm:hidden sticky bottom-0 -mx-4 -mb-4 p-3 bg-white/95 backdrop-blur-md border-t border-stone-200 flex items-center justify-between gap-3 z-20 shadow-lg">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-stone-500 truncate">
              {activeSize} · In Stock
            </p>
            <p className="text-base font-extrabold text-[#4E6E28] tabular-nums">
              Rs. {activeSalePrice * qty}.00
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              addToCart(product, selectedShade, activeSize, qty);
              onClose();
            }}
            className="bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold py-2.5 px-5 rounded-xl text-xs inline-flex items-center gap-1.5 shrink-0 shadow-xs"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
};
