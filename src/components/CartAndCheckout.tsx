import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Tag,
  CheckCircle2,
  ExternalLink,
  AlertCircle,
  MapPin,
  Navigation,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  calculateCartTotals,
  getProductPriceForSize,
  validateCheckoutForm,
  sanitizeUserInput,
  paymentProviders,
  NEPAL_DELIVERY_HUBS,
} from '../utils/commerce';
import {
  detectBrowserGeolocation,
  selectPresetNepalHub,
} from '../utils/geoClient';
import {
  loadLocalCmsState,
  recordOrderInLocalCms,
  safeJsonFetch,
} from '../utils/merchantCms';
import { getThumbnailWebpUrl } from '../utils/imageOptimization';

export const CartAndCheckout: React.FC = () => {
  const {
    cart,
    isCartOpen,
    couponCode,
    discountPercent,
    deliveryLocation,
    setCartOpen,
    updateQty,
    removeFromCart,
    clearCart,
    applyCoupon,
    setDeliveryLocation,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [websiteUrlHoneypot, setWebsiteUrlHoneypot] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'COD' | 'ESEWA' | 'KHALTI' | 'FONEPAY'
  >('COD');
  const [checkoutError, setCheckoutError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [geoDetecting, setGeoDetecting] = useState(false);
  const [geoStatusText, setGeoStatusText] = useState('');

  const [orderConfirmation, setOrderConfirmation] = useState<{
    orderId: string;
    total: number;
    customerName: string;
    phone: string;
    address: string;
    city: string;
    geoCoords?: string;
    geoMapUrl?: string;
    deliveryEta?: string;
    paymentMethod: string;
    paymentData: any;
  } | null>(null);

  useEffect(() => {
    if (checkoutOpen && deliveryLocation) {
      if (!city) setCity(deliveryLocation.city);
      if (!address) setAddress(deliveryLocation.addressSuggestion);
    }
  }, [checkoutOpen, deliveryLocation]);

  const handleUseMyGpsForDelivery = async () => {
    setGeoDetecting(true);
    setGeoStatusText('Detecting your exact GPS coordinates...');
    const res = await detectBrowserGeolocation(city || 'Kathmandu');
    setDeliveryLocation(res.location);
    setCity(res.location.city);
    setAddress(res.location.addressSuggestion);
    setGeoStatusText(res.statusMessage);
    setGeoDetecting(false);
  };

  const handleQuickHubSelect = (hubCity: string) => {
    const loc = selectPresetNepalHub(hubCity);
    setDeliveryLocation(loc);
    setCity(loc.city);
    setAddress(loc.addressSuggestion);
    setGeoStatusText(`Delivery hub pinned to ${loc.city} (${loc.eta}).`);
  };

  const { subtotal, discountAmount, grandTotal } = calculateCartTotals(
    cart,
    discountPercent
  );

  const handleApplyCoupon = async () => {
    const code = sanitizeUserInput(couponInput, 30).trim().toUpperCase();
    if (!code) {
      setCouponFeedback({
        type: 'error',
        text: 'Enter coupon code FIRST10 for 10% OFF.',
      });
      return;
    }

    const apiRes = await safeJsonFetch<{
      valid?: boolean;
      code?: string;
      discountPercent?: number;
      message?: string;
    }>('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });

    if (apiRes.isJsonApi) {
      if (apiRes.ok && apiRes.data?.valid && apiRes.data.code) {
        applyCoupon(apiRes.data.code, Number(apiRes.data.discountPercent) || 10);
        setCouponFeedback({
          type: 'success',
          text: `${apiRes.data.discountPercent}% OFF applied with code ${apiRes.data.code}!`,
        });
      } else {
        setCouponFeedback({
          type: 'error',
          text: apiRes.data?.message || 'Invalid coupon code. Try FIRST10.',
        });
      }
      return;
    }

    // Vercel static/SPA mode: check local CMS coupons first
    const localCoupons = loadLocalCmsState().coupons;
    const matched = localCoupons.find(
      (c) => c.code.toUpperCase() === code && c.active
    );
    if (matched) {
      applyCoupon(matched.code, matched.discountPercent);
      setCouponFeedback({
        type: 'success',
        text: `${matched.discountPercent}% OFF applied with code ${matched.code}!`,
      });
    } else if (code === 'FIRST10' || code === 'SAKSHI10') {
      applyCoupon(code, 10);
      setCouponFeedback({
        type: 'success',
        text: `10% OFF applied with code ${code}!`,
      });
    } else if (code === 'BUNDLE15') {
      applyCoupon(code, 15);
      setCouponFeedback({
        type: 'success',
        text: `15% OFF applied with code ${code}!`,
      });
    } else {
      setCouponFeedback({
        type: 'error',
        text: 'Invalid coupon code. Try FIRST10.',
      });
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    const safeName = sanitizeUserInput(customerName, 120).trim();
    const safePhone = sanitizeUserInput(phone, 30).trim();
    const safeCity = sanitizeUserInput(city, 100).trim();
    const safeAddress = sanitizeUserInput(address, 250).trim();

    const validation = validateCheckoutForm({
      customerName: safeName,
      phone: safePhone,
      city: safeCity,
      address: safeAddress,
      honeypot: websiteUrlHoneypot,
    });

    if (!validation.valid) {
      setCheckoutError(validation.error || 'Please check your delivery details.');
      return;
    }

    setSubmitting(true);
    try {
      const orderItems = cart.map((i) => {
        const { salePrice } = getProductPriceForSize(i.product, i.selectedSize);
        return {
          id: i.product.id,
          slug: i.product.slug,
          name: i.product.name,
          salePrice,
          quantity: i.quantity,
          selectedShade: i.selectedShade,
          selectedSize: i.selectedSize,
        };
      });

      const apiRes = await safeJsonFetch<{
        orderId?: string;
        order?: any;
        paymentData?: any;
        error?: string;
      }>('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: safeName,
          phone: safePhone,
          city: safeCity,
          address: safeAddress,
          website_url: websiteUrlHoneypot,
          geoLat: deliveryLocation?.lat,
          geoLng: deliveryLocation?.lng,
          deliveryEta: deliveryLocation?.eta,
          paymentMethod,
          items: orderItems,
          subtotal,
          discount: discountAmount,
          total: grandTotal,
          couponCode,
        }),
      });

      if (apiRes.isJsonApi) {
        if (!apiRes.ok || !apiRes.data?.orderId) {
          setCheckoutError(apiRes.data?.error || 'Unable to place order.');
          setSubmitting(false);
          return;
        }
        if (apiRes.data.order) {
          recordOrderInLocalCms(apiRes.data.order);
        }
        setCheckoutOpen(false);
        setCartOpen(false);
        clearCart();
        setOrderConfirmation({
          orderId: apiRes.data.orderId,
          total: grandTotal,
          customerName: safeName,
          phone: safePhone,
          address: safeAddress,
          city: safeCity,
          geoCoords: deliveryLocation?.formattedCoords,
          geoMapUrl: deliveryLocation?.mapUrl,
          deliveryEta: deliveryLocation?.eta,
          paymentMethod,
          paymentData: apiRes.data.paymentData,
        });
        setCustomerName('');
        setPhone('');
        setCity('');
        setAddress('');
        return;
      }

      // Vercel static/SPA mode: persist order in local CMS and show confirmation
      const fallbackOrderId = 'SAK-' + Math.floor(100000 + Math.random() * 900000);
      const provider = paymentProviders[paymentMethod] || paymentProviders.COD;
      const paymentData = provider.initiate({
        orderId: fallbackOrderId,
        amountNPR: grandTotal,
        customerName: safeName,
        customerPhone: safePhone,
        originUrl: window.location.origin,
      });
      recordOrderInLocalCms({
        id: fallbackOrderId,
        customerName: safeName,
        phone: safePhone,
        address: safeAddress,
        city: safeCity,
        geoCoords: deliveryLocation?.formattedCoords,
        geoMapUrl: deliveryLocation?.mapUrl,
        deliveryEta: deliveryLocation?.eta,
        itemsJson: JSON.stringify(orderItems),
        subtotal,
        discount: discountAmount,
        total: grandTotal,
        couponCode: couponCode || null,
        paymentMethod,
        status:
          paymentMethod === 'COD'
            ? 'Confirmed (COD)'
            : `Pending (${paymentMethod})`,
        createdAt: new Date().toISOString(),
      });
      setCheckoutOpen(false);
      setCartOpen(false);
      clearCart();
      setOrderConfirmation({
        orderId: fallbackOrderId,
        total: grandTotal,
        customerName: safeName,
        phone: safePhone,
        address: safeAddress,
        city: safeCity,
        geoCoords: deliveryLocation?.formattedCoords,
        geoMapUrl: deliveryLocation?.mapUrl,
        deliveryEta: deliveryLocation?.eta,
        paymentMethod,
        paymentData,
      });
      setCustomerName('');
      setPhone('');
      setCity('');
      setAddress('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* SLIDE-OUT CART DRAWER */}
      {isCartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Cart"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end"
        >
          <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
            <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-[#F7F4EB]">
              <h2 className="font-serif text-xl font-bold flex items-center gap-2 text-[#1E2418]">
                <ShoppingBag className="w-5 h-5 text-[#4E6E28]" />
                <span>Your Sakshi Cart</span>
              </h2>
              <button
                type="button"
                aria-label="Close cart drawer"
                onClick={() => setCartOpen(false)}
                className="p-2 rounded-full hover:bg-stone-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <ShoppingBag className="w-10 h-10 text-stone-300 mx-auto" />
                  <p className="text-sm text-stone-500">
                    Your cart is empty. Explore our 400g &amp; 50g Mehendi and 100g Ayurvedic Powders!
                  </p>
                </div>
              ) : (
                cart.map((item) => {
                  const { salePrice: itemUnitPrice } = getProductPriceForSize(
                    item.product,
                    item.selectedSize
                  );
                  return (
                    <div
                      key={`${item.product.slug}-${item.selectedShade}-${item.selectedSize}`}
                      className="flex gap-4 bg-[#F7F4EB] p-3.5 rounded-2xl border border-stone-200/80"
                    >
                      <img
                        src={getThumbnailWebpUrl(item.product.packImage)}
                        alt={item.product.name}
                        width={64}
                        height={64}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 object-contain bg-white rounded-xl p-1 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-sans font-bold text-xs sm:text-sm text-[#1E2418] truncate">
                          {item.product.name}
                        </h3>
                        <p className="text-xs text-stone-500 mt-0.5">
                          {item.selectedShade} · <strong>{item.selectedSize}</strong>
                        </p>
                        <p className="font-bold text-sm text-[#4E6E28] mt-1 tabular-nums">
                          Rs. {itemUnitPrice * item.quantity}.00{' '}
                          <span className="text-[11px] font-normal text-stone-500">
                            (Rs. {itemUnitPrice} each)
                          </span>
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.product.name}`}
                            onClick={() =>
                              updateQty(
                                item.product.slug,
                                item.selectedShade,
                                item.selectedSize,
                                -1
                              )
                            }
                            className="p-1.5 bg-white rounded-md border border-stone-300 hover:bg-stone-100"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold px-2 tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.product.name}`}
                            onClick={() =>
                              updateQty(
                                item.product.slug,
                                item.selectedShade,
                                item.selectedSize,
                                1
                              )
                            }
                            className="p-1.5 bg-white rounded-md border border-stone-300 hover:bg-stone-100"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(
                                item.product.slug,
                                item.selectedShade,
                                item.selectedSize
                              )
                            }
                            className="ml-auto text-xs text-red-700 hover:underline font-medium"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-stone-200 bg-[#F7F4EB] space-y-4">
                {/* Coupon Code Bar */}
                <div>
                  <div className="flex gap-2">
                    <div className="flex-1 flex items-center bg-white rounded-xl px-3 border border-stone-300">
                      <Tag className="w-4 h-4 text-stone-400 mr-2 shrink-0" />
                      <input
                        type="text"
                        aria-label="Coupon code"
                        value={couponInput}
                        onChange={(e) => setCouponInput(sanitizeUserInput(e.target.value, 30))}
                        placeholder="Coupon code (FIRST10)"
                        className="w-full py-2 text-xs focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="bg-[#1E2418] hover:bg-stone-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors whitespace-nowrap"
                    >
                      Apply
                    </button>
                  </div>
                  {couponFeedback && (
                    <p
                      className={`text-xs font-semibold mt-1.5 ${
                        couponFeedback.type === 'success'
                          ? 'text-[#4E6E28]'
                          : 'text-red-700'
                      }`}
                    >
                      {couponFeedback.text}
                    </p>
                  )}
                </div>

                {/* Summary Totals */}
                <div className="space-y-1.5 text-sm tabular-nums">
                  <div className="flex justify-between text-stone-600">
                    <span>Subtotal</span>
                    <span>Rs. {subtotal}.00</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#4E6E28] font-semibold">
                      <span>Discount ({couponCode})</span>
                      <span>- Rs. {discountAmount}.00</span>
                    </div>
                  )}
                  <div className="flex justify-between text-stone-600 text-xs">
                    <span>
                      Shipping ({deliveryLocation ? deliveryLocation.city : 'Nepal'})
                    </span>
                    <span className="font-semibold text-[#4E6E28]">FREE</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-2 border-t border-stone-300 text-[#1E2418]">
                    <span>Total (NPR)</span>
                    <span>Rs. {grandTotal}.00</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="w-full bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold py-3.5 rounded-xl transition-colors text-sm"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHECKOUT MODAL WITH 1-CLICK GPS DELIVERY PIN */}
      {checkoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCheckoutSubmit}
            noValidate
            className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-4 relative max-h-[92vh] overflow-y-auto border border-stone-200 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close checkout"
              onClick={() => setCheckoutOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-[#F7F4EB] hover:bg-stone-200"
            >
              <X className="w-5 h-5" />
            </button>

            <h2
              id="checkout-modal-title"
              className="font-serif text-2xl font-bold text-[#1E2418]"
            >
              Complete Your Order
            </h2>
            <p className="text-xs text-stone-600 tabular-nums">
              Free Delivery across Nepal · Total Payable:{' '}
              <strong className="text-[#4E6E28]">Rs. {grandTotal}.00</strong>
            </p>

            {/* Geolocation Express Pin Box */}
            <div className="bg-[#F7F4EB] p-3.5 rounded-xl border border-stone-300 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E2418]">
                  <MapPin className="w-4 h-4 text-[#4E6E28] shrink-0" />
                  <span>Easy GPS Delivery Location</span>
                </div>
                <button
                  type="button"
                  disabled={geoDetecting}
                  onClick={handleUseMyGpsForDelivery}
                  className="inline-flex items-center gap-1.5 bg-[#4E6E28] hover:bg-[#3A531D] disabled:opacity-60 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>
                    {geoDetecting
                      ? 'Detecting GPS...'
                      : 'Use My Current Location (GPS)'}
                  </span>
                </button>
              </div>

              {deliveryLocation && (
                <div className="bg-white p-2.5 rounded-lg border border-stone-200 text-[11px] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-[#4E6E28]">
                      Pinned: {deliveryLocation.city} ({deliveryLocation.formattedCoords})
                    </span>
                    <span className="text-stone-600"> · {deliveryLocation.eta}</span>
                  </div>
                  <a
                    href={deliveryLocation.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-[#4E6E28] underline"
                  >
                    Map Pin ↗
                  </a>
                </div>
              )}

              {geoStatusText && (
                <p className="text-[11px] font-medium text-[#4E6E28]">
                  {geoStatusText}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[10px] font-semibold text-stone-500 mr-1">
                  Quick City Pin:
                </span>
                {NEPAL_DELIVERY_HUBS.slice(0, 6).map((hub) => (
                  <button
                    key={hub.city}
                    type="button"
                    onClick={() => handleQuickHubSelect(hub.city)}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                      city === hub.city
                        ? 'bg-[#4E6E28] text-white border-[#4E6E28]'
                        : 'bg-white text-stone-700 border-stone-300 hover:border-[#4E6E28]'
                    }`}
                  >
                    {hub.city}
                  </button>
                ))}
              </div>
            </div>

            {checkoutError && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-800 text-xs font-medium p-3 rounded-xl flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{checkoutError}</span>
              </div>
            )}

            <div className="space-y-3">
              <input
                type="text"
                name="website_url"
                style={{ display: 'none' }}
                tabIndex={-1}
                autoComplete="off"
                value={websiteUrlHoneypot}
                onChange={(e) => setWebsiteUrlHoneypot(e.target.value)}
              />
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  name="customerName"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(sanitizeUserInput(e.target.value, 120))}
                  placeholder="e.g. Sushma Shrestha"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#4E6E28]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Mobile Number (Nepal) *
                </label>
                <input
                  id="checkout-phone"
                  name="phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(sanitizeUserInput(e.target.value, 30))}
                  placeholder="e.g. 9841234567"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#4E6E28]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-city"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  City / District *
                </label>
                <input
                  id="checkout-city"
                  name="city"
                  required
                  value={city}
                  onChange={(e) => setCity(sanitizeUserInput(e.target.value, 100))}
                  placeholder="e.g. Kathmandu, Pokhara, Biratnagar, Chitwan"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#4E6E28]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Delivery Address, Landmark &amp; GPS Pin *
                </label>
                <input
                  id="checkout-address"
                  name="address"
                  required
                  value={address}
                  onChange={(e) => setAddress(sanitizeUserInput(e.target.value, 250))}
                  placeholder="e.g. New Baneshwor, Near Eyeplex Mall"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#4E6E28]"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                Select Payment Method (Nepal)
              </span>
              <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
                {[
                  { id: 'COD', label: 'Cash on Delivery (COD)' },
                  { id: 'ESEWA', label: 'eSewa Mobile Wallet' },
                  { id: 'KHALTI', label: 'Khalti Digital Wallet' },
                  { id: 'FONEPAY', label: 'Fonepay QR / Direct' },
                ].map((pm) => (
                  <label
                    key={pm.id}
                    className={`flex items-center gap-2 p-3 border rounded-xl cursor-pointer transition-colors ${
                      paymentMethod === pm.id
                        ? 'bg-[#F7F4EB] border-[#4E6E28] text-[#4E6E28]'
                        : 'border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={pm.id}
                      checked={paymentMethod === pm.id}
                      onChange={() => setPaymentMethod(pm.id as any)}
                    />
                    <span>{pm.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#4E6E28] hover:bg-[#3A531D] disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition-colors text-sm tabular-nums"
            >
              {submitting
                ? 'Confirming Order...'
                : `Place Order — Rs. ${grandTotal}.00`}
            </button>
          </form>
        </div>
      )}

      {/* ORDER CONFIRMATION + WHATSAPP NOTIFY MODAL */}
      {orderConfirmation && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-confirmed-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 text-center space-y-4 border border-stone-200 shadow-2xl">
            <CheckCircle2 className="w-12 h-12 text-[#4E6E28] mx-auto" />
            <h2
              id="order-confirmed-title"
              className="font-serif text-2xl font-bold text-[#1E2418]"
            >
              Order Confirmed!
            </h2>
            <p className="text-sm text-stone-600 tabular-nums">
              Order ID:{' '}
              <strong className="text-[#1E2418]">
                {orderConfirmation.orderId}
              </strong>
            </p>

            <div className="bg-[#F7F4EB] p-4 rounded-xl text-xs text-left space-y-1.5 border border-stone-200 tabular-nums">
              <p>
                <strong>Customer:</strong> {orderConfirmation.customerName} (
                {orderConfirmation.phone})
              </p>
              <p>
                <strong>Delivery Address:</strong> {orderConfirmation.address},{' '}
                {orderConfirmation.city}
              </p>
              {orderConfirmation.geoCoords && (
                <p>
                  <strong>GPS Pin:</strong> {orderConfirmation.geoCoords}{' '}
                  {orderConfirmation.geoMapUrl && (
                    <a
                      href={orderConfirmation.geoMapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#4E6E28] font-bold underline ml-1"
                    >
                      (Open Map)
                    </a>
                  )}
                </p>
              )}
              {orderConfirmation.deliveryEta && (
                <p>
                  <strong>Estimated Delivery:</strong>{' '}
                  {orderConfirmation.deliveryEta}
                </p>
              )}
              <p>
                <strong>Payment Method:</strong>{' '}
                {orderConfirmation.paymentMethod}
              </p>
              <p>
                <strong>Amount Payable:</strong> Rs. {orderConfirmation.total}
                .00
              </p>
              {orderConfirmation.paymentData?.message && (
                <p className="text-[#4E6E28] font-medium pt-1 border-t border-stone-200">
                  {orderConfirmation.paymentData.message}
                </p>
              )}
            </div>

            <a
              href={`https://wa.me/9779800000000?text=${encodeURIComponent(
                `Namaste Sakshi Mehendi! I placed Order #${orderConfirmation.orderId} for Rs. ${orderConfirmation.total} (${orderConfirmation.paymentMethod}). Name: ${orderConfirmation.customerName}, City: ${orderConfirmation.city}${
                  orderConfirmation.geoMapUrl
                    ? `, GPS Map Pin: ${orderConfirmation.geoMapUrl}`
                    : ''
                }.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-full bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold py-3 px-4 rounded-xl inline-flex items-center justify-center gap-2 transition-colors text-xs sm:text-sm"
            >
              <span>Send Order &amp; GPS Pin on WhatsApp</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => setOrderConfirmation(null)}
              className="w-full py-2 text-xs font-semibold text-stone-600 hover:text-[#1E2418] underline"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </>
  );
};

