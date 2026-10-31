import React, { useState } from 'react';
import {
  Lock,
  Package,
  MessageSquare,
  Tag,
  CheckCircle2,
  AlertCircle,
  LayoutDashboard,
  ShoppingBag,
  Search,
  Download,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Star,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import {
  CATEGORIES,
  HERO_SLIDES,
  DEFAULT_INGREDIENTS,
  DEFAULT_BENEFITS,
  DEFAULT_HOW_TO_USE,
} from '../data/seedData';
import {
  calculateSavePercent,
  computeAdminAnalytics,
  generateOrdersCsv,
  type Product,
  type HeroSlide,
  type AdminOrderRecord,
  type AdminInquiryRecord,
  type AdminCouponRecord,
} from '../utils/commerce';
import {
  loadLocalCmsState,
  saveLocalCmsState,
  resetLocalCmsState,
  verifyAdminPassword,
  safeJsonFetch,
} from '../utils/merchantCms';

interface AdminPanelProps {
  onBackToStore: () => void;
  onProductsUpdated: () => Promise<void>;
}

type AdminTab =
  | 'overview'
  | 'hero'
  | 'products'
  | 'orders'
  | 'inquiries'
  | 'coupons';

interface DashboardState {
  products: Product[];
  heroSlides?: HeroSlide[];
  orders: AdminOrderRecord[];
  inquiries: AdminInquiryRecord[];
  coupons: AdminCouponRecord[];
}

const INITIAL_PRODUCT_FORM = {
  name: '',
  subtitle: '100% Organic · Triple-Sifted Microfine · Heat-Sterilized & Chemical-Free',
  slug: '',
  category: 'Organic Mehendi',
  mrp: 420,
  salePrice: 320,
  stock: 200,
  rating: 4.9,
  reviewCount: 350,
  certifications:
    '100% Organic, Triple-Sifted Microfine, Heat-Sterilized & Bacteria-Free, Zero Chemicals',
  packImage: '/assets/products/sakshi-organic-mehendi-pack.webp',
  resultImage: '/assets/products/sakshi-organic-mehendi-result.webp',
  shades: '100% Pure Organic Leaf',
  sizes: '400g Pack, 50g Pack',
  ingredients: DEFAULT_INGREDIENTS,
  description:
    '100% Organic Sakshi Mehendi available in 400g and 50g packs, alongside 100g Amla, Reetha, Shikakai, Multani Mitti, Indigo & Methi.',
  benefits: DEFAULT_BENEFITS.join('\n'),
  howToUse: DEFAULT_HOW_TO_USE.join('\n'),
  isBestSeller: true,
};

const INITIAL_HERO_FORM: Omit<HeroSlide, 'id'> = {
  image: '/assets/hero/slide1.webp',
  packImage: '',
  resultImage: '',
  kicker: 'Best Seller · No.1 Brand in Nepal Since 2006',
  scriptTitle: 'Pure Sojat & Himalayan Leaf',
  subtitle: 'Available in 400g Family Pack & 50g Pack',
  mainTitle: '100% Organic Mehendi',
  description:
    'Triple-sifted 100% pure organic mehendi powder in 400g and 50g packs for rich natural hair conditioning, cooling scalp therapy, and deep stain with zero chemicals.',
  offerMrp: 420,
  offerPrice: 320,
  theme: 'cream',
  filterCategory: 'Organic Mehendi',
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  onBackToStore,
  onProductsUpdated,
}) => {
  const [adminPass, setAdminPass] = useState('sakshi2006');
  const [adminData, setAdminData] = useState<DashboardState | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Product Editor State
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [prodForm, setProdForm] = useState(INITIAL_PRODUCT_FORM);
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState('All');
  const [productStockFilter, setProductStockFilter] = useState<
    'all' | 'low' | 'bestseller'
  >('all');

  // Orders Filter & Expanded State
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [trackingNotes, setTrackingNotes] = useState<Record<string, string>>({});

  // B2B Inquiries Filter & Notes State
  const [inquiryStageFilter, setInquiryStageFilter] = useState('All');
  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryNotes, setInquiryNotes] = useState<Record<number, string>>({});

  // Coupons State
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState(15);

  // Hero Slides Editor State
  const [showHeroForm, setShowHeroForm] = useState(false);
  const [editingHeroId, setEditingHeroId] = useState<number | null>(null);
  const [heroForm, setHeroForm] = useState<Omit<HeroSlide, 'id'>>(INITIAL_HERO_FORM);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });

  const uploadImageFile = async (
    file: File,
    folder: 'hero' | 'products' | 'categories',
    slotKey: string,
    customFilename?: string
  ): Promise<string | null> => {
    try {
      setUploadingSlot(slotKey);
      const dataUrl = await readFileAsDataUrl(file);
      const apiRes = await safeJsonFetch<{ url?: string; error?: string }>(
        '/api/admin/upload-image',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-password': adminPass,
          },
          body: JSON.stringify({
            folder,
            filename: customFilename || file.name,
            dataUrl,
          }),
        }
      );
      if (apiRes.isJsonApi) {
        if (!apiRes.ok || !apiRes.data?.url) {
          setStatusBanner({
            type: 'error',
            text: apiRes.data?.error || 'Image upload failed.',
          });
          return null;
        }
        return `${apiRes.data.url}?v=${Date.now()}`;
      }
      // Vercel static/SPA mode: return the Data URL directly so images persist in browser CMS
      return dataUrl;
    } catch {
      setStatusBanner({
        type: 'error',
        text: 'Could not upload image file.',
      });
      return null;
    } finally {
      setUploadingSlot(null);
    }
  };

  const loadDashboard = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!verifyAdminPassword(adminPass)) {
      setStatusBanner({
        type: 'error',
        text: 'Incorrect Admin Password. Default password is sakshi2006.',
      });
      return;
    }
    const localState = loadLocalCmsState();
    const apiRes = await safeJsonFetch<DashboardState>('/api/admin/dashboard', {
      headers: { 'x-admin-password': adminPass },
    });
    if (apiRes.isJsonApi && apiRes.ok && apiRes.data) {
      const merged: DashboardState = {
        products: apiRes.data.products,
        heroSlides: apiRes.data.heroSlides || localState.heroSlides,
        orders: apiRes.data.orders,
        inquiries: apiRes.data.inquiries,
        coupons: apiRes.data.coupons,
      };
      saveLocalCmsState({
        ...localState,
        ...merged,
        heroSlides: merged.heroSlides || localState.heroSlides,
      });
      setAdminData(merged);
      setStatusBanner(null);
      return;
    }
    // Vercel static/SPA mode: use local CMS state
    setAdminData({
      products: localState.products,
      heroSlides: localState.heroSlides,
      orders: localState.orders,
      inquiries: localState.inquiries,
      coupons: localState.coupons,
    });
    setStatusBanner(null);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim()) {
      setStatusBanner({
        type: 'error',
        text: 'Product name is required.',
      });
      return;
    }

    const localState = loadLocalCmsState();
    const cleanSlug =
      prodForm.slug.trim() ||
      prodForm.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const shadesArr = prodForm.shades
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sizesArr = prodForm.sizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const certsArr = prodForm.certifications
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const benefitsArr = prodForm.benefits
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const howToUseArr = prodForm.howToUse
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingId) {
      localState.products = localState.products.map((p) =>
        p.id === editingId
          ? {
              ...p,
              name: prodForm.name.trim(),
              subtitle: prodForm.subtitle.trim(),
              slug: cleanSlug,
              category: prodForm.category,
              mrp: Number(prodForm.mrp) || p.mrp,
              salePrice: Number(prodForm.salePrice) || p.salePrice,
              stock: Number(prodForm.stock) || 0,
              rating: Number(prodForm.rating) || 4.9,
              reviewCount: Number(prodForm.reviewCount) || 350,
              certifications: certsArr.length > 0 ? certsArr : p.certifications,
              packImage: prodForm.packImage.trim() || p.packImage,
              resultImage: prodForm.resultImage.trim() || p.resultImage,
              shades: shadesArr.length > 0 ? shadesArr : p.shades,
              sizes: sizesArr.length > 0 ? sizesArr : p.sizes,
              ingredients: prodForm.ingredients.trim() || p.ingredients,
              description: prodForm.description.trim() || p.description,
              benefits: benefitsArr.length > 0 ? benefitsArr : p.benefits,
              howToUse: howToUseArr.length > 0 ? howToUseArr : p.howToUse,
              isBestSeller: Boolean(prodForm.isBestSeller),
            }
          : p
      );
    } else {
      const nextId =
        localState.products.reduce((max, p) => Math.max(max, p.id), 0) + 1;
      localState.products.push({
        id: nextId,
        name: prodForm.name.trim(),
        subtitle: prodForm.subtitle.trim(),
        slug: cleanSlug,
        category: prodForm.category,
        mrp: Number(prodForm.mrp) || 420,
        salePrice: Number(prodForm.salePrice) || 320,
        stock: Number(prodForm.stock) || 150,
        rating: Number(prodForm.rating) || 4.9,
        reviewCount: Number(prodForm.reviewCount) || 120,
        certifications: certsArr,
        packImage:
          prodForm.packImage.trim() ||
          '/assets/products/sakshi-organic-mehendi-pack.webp',
        resultImage:
          prodForm.resultImage.trim() ||
          '/assets/products/sakshi-organic-mehendi-result.webp',
        shades: shadesArr.length > 0 ? shadesArr : ['100% Pure Organic Leaf'],
        sizes: sizesArr.length > 0 ? sizesArr : ['100g Pack'],
        ingredients: prodForm.ingredients.trim() || DEFAULT_INGREDIENTS,
        description: prodForm.description.trim(),
        benefits: benefitsArr.length > 0 ? benefitsArr : DEFAULT_BENEFITS,
        howToUse: howToUseArr.length > 0 ? howToUseArr : DEFAULT_HOW_TO_USE,
        isBestSeller: Boolean(prodForm.isBestSeller),
      });
    }
    saveLocalCmsState(localState);

    await safeJsonFetch('/api/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': adminPass,
      },
      body: JSON.stringify({
        id: editingId,
        ...prodForm,
      }),
    });

    await loadDashboard();
    await onProductsUpdated();
    setEditingId(null);
    setProdForm(INITIAL_PRODUCT_FORM);
    setShowProductForm(false);
    setStatusBanner({
      type: 'success',
      text: editingId
        ? 'Product updated in catalog!'
        : 'New product added to store catalog!',
    });
  };

  const handleQuickProductPatch = async (
    productId: number,
    patch: {
      stock?: number;
      salePrice?: number;
      mrp?: number;
      isBestSeller?: boolean;
      packImage?: string;
      resultImage?: string;
    },
    msg?: string
  ) => {
    const localState = loadLocalCmsState();
    localState.products = localState.products.map((p) =>
      p.id === productId ? { ...p, ...patch } : p
    );
    saveLocalCmsState(localState);

    await safeJsonFetch(`/api/admin/products/${productId}/quick`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': adminPass,
      },
      body: JSON.stringify(patch),
    });

    await loadDashboard();
    await onProductsUpdated();
    if (msg) {
      setStatusBanner({ type: 'success', text: msg });
    }
  };

  const handleQuickProductImageUpload = async (
    p: Product,
    imageType: 'pack' | 'result',
    file?: File
  ) => {
    if (!file) return;
    const uploadedUrl = await uploadImageFile(
      file,
      'products',
      `prod-${p.id}-${imageType}`,
      `${p.slug}-${imageType}-${Date.now()}`
    );
    if (!uploadedUrl) return;
    await handleQuickProductPatch(
      p.id,
      imageType === 'pack'
        ? { packImage: uploadedUrl }
        : { resultImage: uploadedUrl },
      `Updated ${imageType === 'pack' ? 'Pack Image' : 'Hover Result Image'} for "${p.name}"!`
    );
  };

  const handleSaveHeroSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroForm.mainTitle.trim() || !heroForm.image.trim()) {
      setStatusBanner({
        type: 'error',
        text: 'Hero slide main headline and banner image are required.',
      });
      return;
    }

    const localState = loadLocalCmsState();
    if (editingHeroId) {
      localState.heroSlides = localState.heroSlides.map((s) =>
        s.id === editingHeroId ? { ...s, ...heroForm, id: editingHeroId } : s
      );
    } else {
      const nextId =
        localState.heroSlides.reduce((max, s) => Math.max(max, s.id), 0) + 1;
      localState.heroSlides.push({
        id: nextId,
        ...heroForm,
      });
    }
    saveLocalCmsState(localState);

    await safeJsonFetch('/api/admin/hero-slides', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': adminPass,
      },
      body: JSON.stringify({
        id: editingHeroId,
        ...heroForm,
      }),
    });

    await loadDashboard();
    await onProductsUpdated();
    setShowHeroForm(false);
    setEditingHeroId(null);
    setHeroForm(INITIAL_HERO_FORM);
    setStatusBanner({
      type: 'success',
      text: editingHeroId
        ? `Hero Slide #${editingHeroId} updated on homepage carousel!`
        : 'New Hero Slide added to homepage carousel!',
    });
  };

  const handleQuickHeroImageUpload = async (
    slide: HeroSlide,
    field: 'image' | 'packImage' | 'resultImage',
    file?: File
  ) => {
    if (!file) return;
    const uploadedUrl = await uploadImageFile(
      file,
      field === 'image' ? 'hero' : 'products',
      `hero-${slide.id}-${field}`,
      `hero-slide-${slide.id}-${field}-${Date.now()}`
    );
    if (!uploadedUrl) return;

    const localState = loadLocalCmsState();
    localState.heroSlides = localState.heroSlides.map((s) =>
      s.id === slide.id ? { ...s, [field]: uploadedUrl } : s
    );
    saveLocalCmsState(localState);

    await safeJsonFetch('/api/admin/hero-slides', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': adminPass,
      },
      body: JSON.stringify({
        ...slide,
        [field]: uploadedUrl,
      }),
    });

    await loadDashboard();
    await onProductsUpdated();
    setStatusBanner({
      type: 'success',
      text: `Uploaded new ${
        field === 'image'
          ? 'Background Banner'
          : field === 'packImage'
          ? 'Foreground Pack Image'
          : 'Foreground Result Image'
      } for Hero Slide #${slide.id}!`,
    });
  };

  const handleDeleteHeroSlide = async (id: number, title: string) => {
    const localState = loadLocalCmsState();
    if (localState.heroSlides.length <= 1) {
      setStatusBanner({
        type: 'error',
        text: 'At least one hero slide must remain active.',
      });
      return;
    }
    localState.heroSlides = localState.heroSlides.filter((s) => s.id !== id);
    saveLocalCmsState(localState);

    await safeJsonFetch(`/api/admin/hero-slides/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-password': adminPass },
    });

    await loadDashboard();
    await onProductsUpdated();
    setStatusBanner({
      type: 'success',
      text: `Removed Hero Slide "${title}".`,
    });
  };

  const openEditHeroSlide = (slide: HeroSlide) => {
    setEditingHeroId(slide.id);
    setHeroForm({
      image: slide.image,
      packImage: slide.packImage || '',
      resultImage: slide.resultImage || '',
      kicker: slide.kicker,
      scriptTitle: slide.scriptTitle,
      subtitle: slide.subtitle,
      mainTitle: slide.mainTitle,
      description: slide.description,
      offerMrp: slide.offerMrp,
      offerPrice: slide.offerPrice,
      theme: slide.theme,
      filterCategory: slide.filterCategory,
    });
    setShowHeroForm(true);
    setActiveTab('hero');
  };

  const handleDeleteProduct = async (productId: number, name: string) => {
    const localState = loadLocalCmsState();
    localState.products = localState.products.filter((p) => p.id !== productId);
    saveLocalCmsState(localState);

    await safeJsonFetch(`/api/admin/products/${productId}`, {
      method: 'DELETE',
      headers: { 'x-admin-password': adminPass },
    });

    await loadDashboard();
    await onProductsUpdated();
    setStatusBanner({
      type: 'success',
      text: `Removed "${name}" from catalog.`,
    });
  };

  const handleOrderPatch = async (
    orderId: string,
    patch: { status?: string; trackingNote?: string }
  ) => {
    const localState = loadLocalCmsState();
    localState.orders = localState.orders.map((o) =>
      o.id === orderId ? { ...o, ...patch } : o
    );
    saveLocalCmsState(localState);

    await safeJsonFetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': adminPass,
      },
      body: JSON.stringify(patch),
    });

    await loadDashboard();
    setStatusBanner({
      type: 'success',
      text: `Updated order ${orderId}.`,
    });
  };

  const handleDeleteOrder = async (orderId: string) => {
    const localState = loadLocalCmsState();
    localState.orders = localState.orders.filter((o) => o.id !== orderId);
    saveLocalCmsState(localState);

    await safeJsonFetch(`/api/admin/orders/${orderId}`, {
      method: 'DELETE',
      headers: { 'x-admin-password': adminPass },
    });

    await loadDashboard();
    setStatusBanner({
      type: 'success',
      text: `Deleted order ${orderId}.`,
    });
  };

  const handleInquiryPatch = async (
    id: number,
    patch: { status?: string; notes?: string }
  ) => {
    const localState = loadLocalCmsState();
    localState.inquiries = localState.inquiries.map((inq) =>
      inq.id === id ? { ...inq, ...patch } : inq
    );
    saveLocalCmsState(localState);

    await safeJsonFetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': adminPass,
      },
      body: JSON.stringify(patch),
    });

    await loadDashboard();
    setStatusBanner({
      type: 'success',
      text: `Updated B2B inquiry #${id}.`,
    });
  };

  const handleDeleteInquiry = async (id: number) => {
    const localState = loadLocalCmsState();
    localState.inquiries = localState.inquiries.filter((inq) => inq.id !== id);
    saveLocalCmsState(localState);

    await safeJsonFetch(`/api/admin/inquiries/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-password': adminPass },
    });

    await loadDashboard();
    setStatusBanner({
      type: 'success',
      text: `Deleted wholesale inquiry #${id}.`,
    });
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;
    const savedCode = newCouponCode.trim().toUpperCase();
    const localState = loadLocalCmsState();
    const existingIdx = localState.coupons.findIndex(
      (c) => c.code.toUpperCase() === savedCode
    );
    if (existingIdx >= 0) {
      localState.coupons[existingIdx] = {
        code: savedCode,
        discountPercent: Number(newCouponDiscount) || 10,
        active: true,
      };
    } else {
      localState.coupons.push({
        code: savedCode,
        discountPercent: Number(newCouponDiscount) || 10,
        active: true,
      });
    }
    saveLocalCmsState(localState);

    await safeJsonFetch('/api/admin/coupons', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': adminPass,
      },
      body: JSON.stringify({
        code: savedCode,
        discountPercent: newCouponDiscount,
      }),
    });

    setNewCouponCode('');
    await loadDashboard();
    setStatusBanner({
      type: 'success',
      text: `Coupon ${savedCode} (${newCouponDiscount}% OFF) saved!`,
    });
  };

  const handleToggleCoupon = async (code: string, active: boolean) => {
    const localState = loadLocalCmsState();
    localState.coupons = localState.coupons.map((c) =>
      c.code === code ? { ...c, active } : c
    );
    saveLocalCmsState(localState);

    await safeJsonFetch(`/api/admin/coupons/${code}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': adminPass,
      },
      body: JSON.stringify({ active }),
    });

    await loadDashboard();
    setStatusBanner({
      type: 'success',
      text: `Coupon ${code} is now ${active ? 'Active' : 'Paused'}.`,
    });
  };

  const handleDeleteCoupon = async (code: string) => {
    const localState = loadLocalCmsState();
    localState.coupons = localState.coupons.filter((c) => c.code !== code);
    saveLocalCmsState(localState);

    await safeJsonFetch(`/api/admin/coupons/${code}`, {
      method: 'DELETE',
      headers: { 'x-admin-password': adminPass },
    });

    await loadDashboard();
    setStatusBanner({
      type: 'success',
      text: `Deleted coupon ${code}.`,
    });
  };

  const handleResetDefaults = async () => {
    const reset = resetLocalCmsState();
    setAdminData({
      products: reset.products,
      heroSlides: reset.heroSlides,
      orders: reset.orders,
      inquiries: reset.inquiries,
      coupons: reset.coupons,
    });
    await onProductsUpdated();
    setStatusBanner({
      type: 'success',
      text: 'Restored canonical 9-product catalog, hero slides, and default coupons.',
    });
  };

  const handleExportOrdersCsv = () => {
    if (!adminData) return;
    const csv = generateOrdersCsv(adminData.orders);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sakshi-mehendi-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusBanner({
      type: 'success',
      text: `Exported ${adminData.orders.length} orders to CSV.`,
    });
  };

  const openEditProduct = (p: Product) => {
    setEditingId(p.id);
    setProdForm({
      name: p.name,
      subtitle:
        p.subtitle ||
        '100% Organic · Triple-Sifted Microfine · Heat-Sterilized & Chemical-Free',
      slug: p.slug,
      category: p.category,
      mrp: p.mrp,
      salePrice: p.salePrice,
      stock: p.stock,
      rating: p.rating ?? 4.8,
      reviewCount: p.reviewCount ?? 320,
      certifications: Array.isArray(p.certifications)
        ? p.certifications.join(', ')
        : '100% Organic, Triple-Sifted Microfine, Heat-Sterilized & Bacteria-Free',
      packImage: p.packImage,
      resultImage: p.resultImage,
      shades: Array.isArray(p.shades) ? p.shades.join(', ') : String(p.shades || ''),
      sizes: Array.isArray(p.sizes) ? p.sizes.join(', ') : String(p.sizes || ''),
      ingredients: p.ingredients || DEFAULT_INGREDIENTS,
      description: p.description || '',
      benefits: Array.isArray(p.benefits)
        ? p.benefits.join('\n')
        : String(p.benefits || ''),
      howToUse: Array.isArray(p.howToUse)
        ? p.howToUse.join('\n')
        : String(p.howToUse || ''),
      isBestSeller: Boolean(p.isBestSeller ?? true),
    });
    setShowProductForm(true);
    setActiveTab('products');
  };

  if (!adminData) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-xs font-semibold text-[#4E6E28]">
              Store Management · Sakshi Mehendi Nepal
            </p>
            <h1 className="font-serif text-3xl font-bold flex items-center gap-2 text-[#1E2418]">
              <Lock className="w-6 h-6 text-[#4E6E28]" />
              <span>Admin Operations Console</span>
            </h1>
          </div>
          <button
            type="button"
            onClick={onBackToStore}
            className="px-4 py-2 rounded-xl bg-[#F7F4EB] hover:bg-[#EFECE1] text-xs sm:text-sm font-semibold text-[#1E2418] transition-colors"
          >
            ← Back to Storefront
          </button>
        </div>

        {statusBanner && (
          <div
            role="status"
            className="max-w-md mx-auto mb-6 p-4 rounded-xl border bg-red-50 border-red-200 text-red-800 text-xs sm:text-sm font-medium flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{statusBanner.text}</span>
          </div>
        )}

        <form
          onSubmit={loadDashboard}
          className="max-w-md mx-auto bg-[#F7F4EB] p-8 rounded-2xl border border-stone-200 space-y-4"
        >
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-bold text-[#1E2418]">
              Merchant Authentication
            </h2>
            <p className="text-xs text-stone-600">
              Sign in to manage catalog inventory, Nepal COD/eSewa/Khalti orders, B2B white-label leads, and promotions.
            </p>
          </div>
          <div>
            <label
              htmlFor="admin-password-input"
              className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5"
            >
              Admin Password
            </label>
            <input
              id="admin-password-input"
              type="password"
              value={adminPass}
              onChange={(e) => setAdminPass(e.target.value)}
              placeholder="Default: sakshi2006"
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:border-[#4E6E28]"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold py-3 rounded-xl transition-colors text-sm"
          >
            Unlock Admin Dashboard
          </button>
        </form>
      </section>
    );
  }

  const stats = computeAdminAnalytics(
    adminData.products,
    adminData.orders,
    adminData.inquiries,
    adminData.coupons
  );

  // Filtered Products
  const filteredProducts = adminData.products.filter((p) => {
    const matchesCat =
      productCatFilter === 'All' || p.category === productCatFilter;
    const matchesSearch =
      !productSearch.trim() ||
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.slug.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase());
    const matchesStock =
      productStockFilter === 'all' ||
      (productStockFilter === 'low' && p.stock < 110) ||
      (productStockFilter === 'bestseller' && Boolean(p.isBestSeller ?? true));
    return matchesCat && matchesSearch && matchesStock;
  });

  // Filtered Orders
  const filteredOrders = adminData.orders.filter((o) => {
    const matchesStatus =
      orderStatusFilter === 'All' || o.status === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  // Filtered Inquiries
  const filteredInquiries = adminData.inquiries.filter((inq) => {
    const currentStage = inq.status || 'New';
    const matchesStage =
      inquiryStageFilter === 'All' || currentStage === inquiryStageFilter;
    const q = inquirySearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      inq.businessName.toLowerCase().includes(q) ||
      inq.name.toLowerCase().includes(q) ||
      inq.phone.toLowerCase().includes(q);
    return matchesStage && matchesQuery;
  });

  const heroSlidesList =
    Array.isArray(adminData.heroSlides) && adminData.heroSlides.length > 0
      ? adminData.heroSlides
      : HERO_SLIDES;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1 w-full space-y-6">
      {/* TOP BAR CONTRACT: Breadcrumb Left + Primary Actions Right */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <p className="text-xs font-semibold text-[#4E6E28]">
            Store Management / Sakshi Mehendi® Nepal
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E2418]">
            Merchant Operations Console
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadDashboard()}
            className="px-3.5 py-2 rounded-lg border border-stone-300 hover:bg-[#F7F4EB] text-xs font-semibold text-[#1E2418] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Data</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-lg border border-stone-300 hover:bg-[#F7F4EB] text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('hero');
            }}
            className="px-3.5 py-2 rounded-lg border border-[#4E6E28] bg-white hover:bg-[#F7F4EB] text-[#4E6E28] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <ImageIcon className="w-4 h-4" />
            <span>Hero Banners &amp; Images</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setProdForm(INITIAL_PRODUCT_FORM);
              setShowProductForm(true);
              setActiveTab('products');
            }}
            className="px-4 py-2 rounded-lg bg-[#4E6E28] hover:bg-[#3A531D] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Product &amp; Photos</span>
          </button>

          <button
            type="button"
            onClick={onBackToStore}
            className="px-4 py-2 rounded-lg bg-[#F7F4EB] hover:bg-[#EFECE1] text-xs font-semibold text-[#1E2418] whitespace-nowrap"
          >
            ← Back to Storefront
          </button>
        </div>
      </div>

      {/* STATUS FEEDBACK BANNER */}
      {statusBanner && (
        <div
          role="status"
          className={`p-3.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center justify-between gap-2 ${
            statusBanner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusBanner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#4E6E28] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{statusBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-xs underline opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* EXECUTIVE KPI STRIP (TABULAR-NUMS) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 tabular-nums">
        <div className="bg-[#F7F4EB] p-4 rounded-xl border border-stone-200">
          <p className="text-xs font-medium text-stone-500">Net Revenue (NPR)</p>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1E2418] mt-1">
            Rs. {stats.totalRevenue.toLocaleString()}
          </p>
          <p className="text-[11px] text-[#4E6E28] font-semibold mt-1">
            Avg. Order: Rs. {stats.averageOrderValue.toLocaleString()}
          </p>
        </div>

        <div className="bg-[#F7F4EB] p-4 rounded-xl border border-stone-200">
          <p className="text-xs font-medium text-stone-500">Customer Orders</p>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1E2418] mt-1">
            {stats.totalOrders}
          </p>
          <p className="text-[11px] text-amber-800 font-semibold mt-1">
            {stats.pendingOrdersCount} awaiting dispatch · {stats.deliveredOrdersCount} delivered
          </p>
        </div>

        <div className="bg-[#F7F4EB] p-4 rounded-xl border border-stone-200">
          <p className="text-xs font-medium text-stone-500">Catalog Inventory</p>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1E2418] mt-1">
            {stats.totalInventoryUnits.toLocaleString()} units
          </p>
          <p className="text-[11px] text-stone-600 mt-1">
            {adminData.products.length} SKUs · Value Rs.{' '}
            {stats.totalInventoryValue.toLocaleString()}
          </p>
        </div>

        <div className="bg-[#F7F4EB] p-4 rounded-xl border border-stone-200">
          <p className="text-xs font-medium text-stone-500">B2B Wholesale CRM</p>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1E2418] mt-1">
            {stats.totalInquiries} leads
          </p>
          <p className="text-[11px] text-[#4E6E28] font-semibold mt-1">
            {stats.newInquiriesCount} new inquiries to quote
          </p>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-[#F7F4EB] p-4 rounded-xl border border-stone-200">
          <p className="text-xs font-medium text-stone-500">Promotions &amp; Alerts</p>
          <p className="text-xl sm:text-2xl font-extrabold text-[#4E6E28] mt-1">
            {stats.activeCouponsCount} active codes
          </p>
          <p className="text-[11px] text-stone-600 mt-1">
            {stats.lowStockCount} SKUs below 110 units
          </p>
        </div>
      </div>

      {/* WORKSPACE TAB NAVIGATION */}
      <div
        role="tablist"
        aria-label="Admin Console Sections"
        className="flex items-center gap-1.5 p-1.5 bg-[#F7F4EB] rounded-xl border border-stone-200 overflow-x-auto"
      >
        {[
          {
            id: 'overview' as const,
            label: 'Overview & Analytics',
            icon: LayoutDashboard,
          },
          {
            id: 'hero' as const,
            label: `Hero Banners & Slides (${heroSlidesList.length})`,
            icon: ImageIcon,
          },
          {
            id: 'products' as const,
            label: `Products & Images (${adminData.products.length})`,
            icon: Package,
          },
          {
            id: 'orders' as const,
            label: `Orders & Dispatch (${adminData.orders.length})`,
            icon: ShoppingBag,
          },
          {
            id: 'inquiries' as const,
            label: `Wholesale / B2B CRM (${adminData.inquiries.length})`,
            icon: MessageSquare,
          },
          {
            id: 'coupons' as const,
            label: `Coupons (${adminData.coupons.length})`,
            icon: Tag,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'bg-[#4E6E28] text-white shadow-xs'
                  : 'text-stone-700 hover:text-[#1E2418] hover:bg-white/70'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & ANALYTICS */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Storefront Media & Image Studio Quick Access */}
          <div className="bg-[#F7F4EB] p-4 sm:p-5 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#4E6E28] text-white flex items-center justify-center shrink-0">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-base sm:text-lg font-bold text-[#1E2418]">
                  Storefront Image &amp; Banner Studio
                </h2>
                <p className="text-xs text-stone-600">
                  Upload custom Hero Carousel banners, foreground product composites, and SKU Pack &amp; Hover Result images directly from your computer.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab('hero')}
                className="px-4 py-2 rounded-lg bg-[#4E6E28] hover:bg-[#3A531D] text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Manage Hero Section Images ({heroSlidesList.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className="px-4 py-2 rounded-lg bg-white hover:bg-stone-50 text-[#1E2418] border border-stone-300 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5 text-[#4E6E28]" />
                <span>Manage Product Pack &amp; Hover Images</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Category Breakdown Table */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-stone-200 overflow-hidden">
              <div className="p-4 bg-[#F7F4EB] border-b border-stone-200 flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-[#1E2418]">
                  Category Inventory &amp; Valuation Breakdown
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="text-xs font-semibold text-[#4E6E28] hover:underline"
                >
                  Manage All SKUs →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left tabular-nums">
                  <thead className="bg-stone-50 text-stone-500 border-b border-stone-200 text-xs uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Category</th>
                      <th className="py-2.5 px-4 text-right">SKUs</th>
                      <th className="py-2.5 px-4 text-right">Total Stock</th>
                      <th className="py-2.5 px-4 text-right">Avg. Price</th>
                      <th className="py-2.5 px-4 text-right">Stock Value (NPR)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CATEGORIES.map((cat) => {
                      const catProducts = adminData.products.filter(
                        (p) => p.category === cat
                      );
                      const units = catProducts.reduce((s, p) => s + p.stock, 0);
                      const avgPrice =
                        catProducts.length > 0
                          ? Math.round(
                              catProducts.reduce((s, p) => s + p.salePrice, 0) /
                                catProducts.length
                            )
                          : 0;
                      const stockValue = catProducts.reduce(
                        (s, p) => s + p.stock * p.salePrice,
                        0
                      );

                      return (
                        <tr
                          key={cat}
                          className="border-b border-stone-100 hover:bg-[#F7F4EB]/50"
                        >
                          <td className="py-3 px-4 font-semibold text-[#1E2418]">
                            {cat}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {catProducts.length}
                          </td>
                          <td className="py-3 px-4 text-right font-medium">
                            {units} units
                          </td>
                          <td className="py-3 px-4 text-right">
                            Rs. {avgPrice}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-[#4E6E28]">
                            Rs. {stockValue.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Low-Stock Restock Action Panel */}
            <div className="lg:col-span-5 bg-white rounded-xl border border-stone-200 overflow-hidden flex flex-col">
              <div className="p-4 bg-[#F7F4EB] border-b border-stone-200 flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-[#1E2418]">
                  Quick Restock Queue
                </h2>
                <span className="text-xs font-semibold text-stone-600 tabular-nums">
                  {stats.lowStockProducts.length} SKUs &lt; 110 units
                </span>
              </div>

              <div className="p-4 space-y-3 flex-1">
                {adminData.products
                  .slice()
                  .sort((a, b) => a.stock - b.stock)
                  .slice(0, 4)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F4EB] border border-stone-200/80 tabular-nums"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={p.packImage}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 object-contain rounded-lg bg-white p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1E2418] truncate">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-stone-600">
                            Stock:{' '}
                            <strong
                              className={
                                p.stock < 110
                                  ? 'text-amber-700'
                                  : 'text-[#4E6E28]'
                              }
                            >
                              {p.stock} units
                            </strong>{' '}
                            · Rs. {p.salePrice}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleQuickProductPatch(
                            p.id,
                            { stock: p.stock + 50 },
                            `Restocked +50 units for ${p.name}`
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#4E6E28] hover:bg-[#3A531D] text-white text-xs font-bold whitespace-nowrap shrink-0"
                      >
                        +50 Stock
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Recent Orders Snapshot */}
          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
            <div className="p-4 bg-[#F7F4EB] border-b border-stone-200 flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#1E2418]">
                Recent Orders
              </h2>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleExportOrdersCsv}
                  className="text-xs font-semibold text-[#1E2418] hover:underline inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#4E6E28] hover:underline"
                >
                  View All Orders →
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left tabular-nums">
                <thead className="bg-stone-50 text-stone-500 border-b border-stone-200 text-xs uppercase">
                  <tr>
                    <th className="py-2.5 px-4">Order ID</th>
                    <th className="py-2.5 px-4">Customer</th>
                    <th className="py-2.5 px-4">City / Address</th>
                    <th className="py-2.5 px-4">Payment</th>
                    <th className="py-2.5 px-4 text-right">Total (NPR)</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {adminData.orders.slice(0, 5).map((o) => (
                    <tr
                      key={o.id}
                      className="border-b border-stone-100 hover:bg-[#F7F4EB]/50"
                    >
                      <td className="py-3 px-4 font-bold text-[#1E2418]">
                        {o.id}
                      </td>
                      <td className="py-3 px-4">
                        {o.customerName} ({o.phone})
                      </td>
                      <td className="py-3 px-4">
                        {o.city} — {o.address}
                      </td>
                      <td className="py-3 px-4 font-medium">
                        {o.paymentMethod}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#4E6E28]">
                        Rs. {o.total}.00
                      </td>
                      <td className="py-3 px-4">
                        <select
                          aria-label={`Order status for ${o.id}`}
                          value={o.status}
                          onChange={(e) =>
                            handleOrderPatch(o.id, { status: e.target.value })
                          }
                          className="border border-stone-300 rounded-lg px-2.5 py-1 text-xs bg-white"
                        >
                          <option>Confirmed (COD)</option>
                          <option>Pending (ESEWA)</option>
                          <option>Pending (KHALTI)</option>
                          <option>Pending (FONEPAY)</option>
                          <option>Processing</option>
                          <option>Dispatched</option>
                          <option>Delivered</option>
                          <option>Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1.5: HERO BANNERS & SLIDES STUDIO */}
      {activeTab === 'hero' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F7F4EB] p-4 rounded-xl border border-stone-200">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#1E2418]">
                Homepage Hero Carousel Banners &amp; Slide Images
              </h2>
              <p className="text-xs text-stone-600">
                Upload custom background banner photos, foreground Pack &amp; Result images, or edit headlines and offer pricing for each Hero slide.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingHeroId(null);
                setHeroForm(INITIAL_HERO_FORM);
                setShowHeroForm(!showHeroForm);
              }}
              className="px-4 py-2 rounded-lg bg-[#4E6E28] hover:bg-[#3A531D] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>
                {showHeroForm ? 'Close Hero Slide Editor' : 'Add New Hero Slide'}
              </span>
            </button>
          </div>

          {showHeroForm && (
            <form
              onSubmit={handleSaveHeroSlide}
              className="bg-[#F7F4EB] p-6 rounded-xl border border-stone-300 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <h3 className="font-serif text-xl font-bold text-[#1E2418]">
                  {editingHeroId
                    ? `Edit Hero Slide #${editingHeroId}: ${heroForm.mainTitle}`
                    : 'Create New Hero Carousel Slide'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setShowHeroForm(false);
                    setEditingHeroId(null);
                  }}
                  className="text-xs font-semibold text-stone-600 hover:text-[#1E2418] underline"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Main Headline *
                    </label>
                    <input
                      required
                      value={heroForm.mainTitle}
                      onChange={(e) =>
                        setHeroForm({ ...heroForm, mainTitle: e.target.value })
                      }
                      placeholder="e.g. Organic Henna Paste"
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Uppercase Subtitle
                    </label>
                    <input
                      value={heroForm.subtitle}
                      onChange={(e) =>
                        setHeroForm({ ...heroForm, subtitle: e.target.value })
                      }
                      placeholder="e.g. Our Ready-To-Use"
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Script Accent Title
                    </label>
                    <input
                      value={heroForm.scriptTitle}
                      onChange={(e) =>
                        setHeroForm({ ...heroForm, scriptTitle: e.target.value })
                      }
                      placeholder="e.g. Introducing"
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Top Kicker Badge Text
                    </label>
                    <input
                      value={heroForm.kicker}
                      onChange={(e) =>
                        setHeroForm({ ...heroForm, kicker: e.target.value })
                      }
                      placeholder="Best Seller · No.1 Brand in Nepal Since 2006"
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Offer MRP (Rs.)
                      </label>
                      <input
                        type="number"
                        value={heroForm.offerMrp}
                        onChange={(e) =>
                          setHeroForm({
                            ...heroForm,
                            offerMrp: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Offer Price (Rs.)
                      </label>
                      <input
                        type="number"
                        value={heroForm.offerPrice}
                        onChange={(e) =>
                          setHeroForm({
                            ...heroForm,
                            offerPrice: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Slide Palette Theme
                      </label>
                      <select
                        value={heroForm.theme}
                        onChange={(e) =>
                          setHeroForm({
                            ...heroForm,
                            theme: e.target.value as HeroSlide['theme'],
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold"
                      >
                        <option value="cream">Warm Cream</option>
                        <option value="sage">Herbal Sage</option>
                        <option value="pistachio">Botanical Pistachio</option>
                        <option value="maroon">Bridal Maroon (Dark)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Target Category
                      </label>
                      <select
                        value={heroForm.filterCategory}
                        onChange={(e) =>
                          setHeroForm({
                            ...heroForm,
                            filterCategory: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Hero Background Banner Image Path + Direct File Upload */}
                  <div className="sm:col-span-2 bg-white p-3.5 rounded-xl border border-stone-200 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-[#1E2418]">
                        Hero Background Banner Image *
                      </label>
                      <label className="px-3 py-1.5 rounded-lg bg-[#4E6E28] hover:bg-[#3A531D] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingSlot === 'hero-form-bg'
                            ? 'Uploading...'
                            : 'Upload Banner Image File'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const url = await uploadImageFile(
                              file,
                              'hero',
                              'hero-form-bg',
                              `hero-banner-${Date.now()}`
                            );
                            if (url) {
                              setHeroForm((prev) => ({ ...prev, image: url }));
                              setStatusBanner({
                                type: 'success',
                                text: 'Hero background banner uploaded! Click Save Hero Slide to publish.',
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      value={heroForm.image}
                      onChange={(e) =>
                        setHeroForm({ ...heroForm, image: e.target.value })
                      }
                      placeholder="/assets/hero/slide1.webp or https://..."
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-[#F7F4EB] text-xs"
                    />
                  </div>

                  {/* Optional Custom Foreground Pack & Result Images for Hero Right Column */}
                  <div className="bg-white p-3.5 rounded-xl border border-stone-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-[#1E2418]">
                        Hero Foreground Pack Image (Optional)
                      </label>
                      <label className="px-2.5 py-1 rounded-lg bg-[#F7F4EB] hover:bg-[#4E6E28] hover:text-white text-[#1E2418] border border-stone-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>Upload Pack</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const url = await uploadImageFile(
                              file,
                              'products',
                              'hero-form-pack',
                              `hero-pack-${Date.now()}`
                            );
                            if (url) {
                              setHeroForm((prev) => ({
                                ...prev,
                                packImage: url,
                              }));
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      value={heroForm.packImage || ''}
                      onChange={(e) =>
                        setHeroForm({ ...heroForm, packImage: e.target.value })
                      }
                      placeholder="Leave blank to auto-use category product pack"
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-[#F7F4EB] text-xs"
                    />
                  </div>

                  <div className="bg-white p-3.5 rounded-xl border border-stone-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-[#1E2418]">
                        Hero Foreground Result Image (Optional)
                      </label>
                      <label className="px-2.5 py-1 rounded-lg bg-[#F7F4EB] hover:bg-[#4E6E28] hover:text-white text-[#1E2418] border border-stone-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>Upload Result</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const url = await uploadImageFile(
                              file,
                              'products',
                              'hero-form-result',
                              `hero-result-${Date.now()}`
                            );
                            if (url) {
                              setHeroForm((prev) => ({
                                ...prev,
                                resultImage: url,
                              }));
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      value={heroForm.resultImage || ''}
                      onChange={(e) =>
                        setHeroForm({ ...heroForm, resultImage: e.target.value })
                      }
                      placeholder="Leave blank to auto-use category result photo"
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-[#F7F4EB] text-xs"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Slide Description Copy
                    </label>
                    <textarea
                      rows={2}
                      value={heroForm.description}
                      onChange={(e) =>
                        setHeroForm({
                          ...heroForm,
                          description: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>
                </div>

                {/* Live Hero Slide Preview */}
                <div className="lg:col-span-4 bg-white p-4 rounded-xl border border-stone-200 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      Live Hero Banner Preview
                    </p>
                    <div className="relative rounded-xl overflow-hidden border border-stone-200 h-44 bg-[#F7F4EB]">
                      <img
                        src={heroForm.image}
                        alt="Hero banner preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-transparent p-4 flex flex-col justify-end text-white">
                        <span className="text-[10px] uppercase tracking-wider text-[#D8A128] font-bold">
                          {heroForm.subtitle}
                        </span>
                        <p className="font-serif text-lg font-bold leading-tight">
                          {heroForm.mainTitle || 'Untitled Slide'}
                        </p>
                        <p className="text-xs font-bold mt-1 text-[#D8A128]">
                          Offer: Rs. {heroForm.offerPrice} (MRP Rs.{' '}
                          {heroForm.offerMrp})
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold py-3 px-4 rounded-xl transition-colors text-xs sm:text-sm"
                  >
                    {editingHeroId
                      ? 'Save Hero Slide Changes'
                      : 'Publish New Hero Slide'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Grid of Active Hero Carousel Slides */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {heroSlidesList.map((slide, index) => {
              const linkedProduct =
                adminData.products.find(
                  (p) => p.category === slide.filterCategory
                ) || adminData.products[0];
              const displayPack = slide.packImage || linkedProduct?.packImage;
              const displayResult =
                slide.resultImage || linkedProduct?.resultImage;

              return (
                <div
                  key={slide.id}
                  className="bg-white rounded-xl border border-stone-200 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* Slide Visual Banner Header */}
                    <div className="relative h-48 bg-[#F7F4EB] border-b border-stone-200 overflow-hidden">
                      <img
                        src={slide.image}
                        alt={slide.mainTitle}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-[#1E2418]/80 via-[#1E2418]/45 to-transparent p-4 flex flex-col justify-between text-white">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded bg-[#4E6E28] text-white text-[11px] font-bold">
                            Slide #{index + 1} · {slide.filterCategory}
                          </span>
                          <span className="px-2.5 py-0.5 rounded bg-black/50 text-white text-[11px] font-semibold capitalize">
                            Theme: {slide.theme}
                          </span>
                        </div>

                        <div>
                          <p className="text-[11px] text-[#D8A128] font-semibold">
                            {slide.kicker}
                          </p>
                          <h3 className="font-serif text-xl font-bold leading-snug">
                            {slide.subtitle} — {slide.mainTitle}
                          </h3>
                          <p className="text-xs font-bold mt-1 tabular-nums">
                            Offer: Rs. {slide.offerPrice}{' '}
                            <span className="line-through opacity-70 font-normal ml-1">
                              Rs. {slide.offerMrp}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Foreground Pack & Result Thumbnails + Direct Quick Upload Buttons */}
                    <div className="p-4 space-y-3">
                      <div className="grid grid-cols-3 gap-2.5 text-center">
                        <div className="bg-[#F7F4EB] p-2 rounded-lg border border-stone-200/80 flex flex-col justify-between">
                          <img
                            src={slide.image}
                            alt="Banner background"
                            referrerPolicy="no-referrer"
                            className="h-14 w-full object-cover rounded"
                          />
                          <label className="mt-2 px-2 py-1 rounded bg-[#4E6E28] hover:bg-[#3A531D] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer">
                            <Upload className="w-3 h-3" />
                            <span>
                              {uploadingSlot === `hero-${slide.id}-image`
                                ? 'Saving...'
                                : 'Banner Img'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              aria-label={`Upload banner image for slide ${index + 1}`}
                              className="hidden"
                              onChange={(e) =>
                                handleQuickHeroImageUpload(
                                  slide,
                                  'image',
                                  e.target.files?.[0]
                                )
                              }
                            />
                          </label>
                        </div>

                        <div className="bg-[#F7F4EB] p-2 rounded-lg border border-stone-200/80 flex flex-col justify-between">
                          {displayPack && (
                            <img
                              src={displayPack}
                              alt="Hero pack"
                              referrerPolicy="no-referrer"
                              className="h-14 w-full object-contain rounded bg-white p-0.5"
                            />
                          )}
                          <label className="mt-2 px-2 py-1 rounded bg-white hover:bg-[#4E6E28] hover:text-white text-[#1E2418] border border-stone-300 text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors">
                            <Upload className="w-3 h-3" />
                            <span>
                              {uploadingSlot === `hero-${slide.id}-packImage`
                                ? 'Saving...'
                                : 'Pack Img'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              aria-label={`Upload foreground pack image for slide ${index + 1}`}
                              className="hidden"
                              onChange={(e) =>
                                handleQuickHeroImageUpload(
                                  slide,
                                  'packImage',
                                  e.target.files?.[0]
                                )
                              }
                            />
                          </label>
                        </div>

                        <div className="bg-[#F7F4EB] p-2 rounded-lg border border-stone-200/80 flex flex-col justify-between">
                          {displayResult && (
                            <img
                              src={displayResult}
                              alt="Hero result"
                              referrerPolicy="no-referrer"
                              className="h-14 w-full object-cover rounded"
                            />
                          )}
                          <label className="mt-2 px-2 py-1 rounded bg-white hover:bg-[#4E6E28] hover:text-white text-[#1E2418] border border-stone-300 text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors">
                            <Upload className="w-3 h-3" />
                            <span>
                              {uploadingSlot === `hero-${slide.id}-resultImage`
                                ? 'Saving...'
                                : 'Result Img'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              aria-label={`Upload foreground result image for slide ${index + 1}`}
                              className="hidden"
                              onChange={(e) =>
                                handleQuickHeroImageUpload(
                                  slide,
                                  'resultImage',
                                  e.target.files?.[0]
                                )
                              }
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-3 bg-[#F7F4EB] border-t border-stone-200 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-stone-500 truncate">
                      {slide.image}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditHeroSlide(slide)}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#4E6E28] hover:text-white text-[#1E2418] border border-stone-300 text-xs font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Slide &amp; Images</span>
                      </button>
                      {heroSlidesList.length > 1 && (
                        <button
                          type="button"
                          aria-label={`Delete hero slide ${slide.mainTitle}`}
                          onClick={() =>
                            handleDeleteHeroSlide(slide.id, slide.mainTitle)
                          }
                          className="p-1.5 rounded-lg text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS & INVENTORY MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          {/* Search & Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F7F4EB] p-4 rounded-xl border border-stone-200">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="flex items-center bg-white rounded-lg px-3 py-2 border border-stone-300 w-full sm:w-64">
                <Search className="w-4 h-4 text-stone-400 mr-2 shrink-0" />
                <input
                  type="search"
                  aria-label="Search catalog products"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search SKU name or slug..."
                  className="text-xs w-full focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter catalog by category"
                value={productCatFilter}
                onChange={(e) => setProductCatFilter(e.target.value)}
                className="bg-white text-xs font-semibold px-3 py-2 rounded-lg border border-stone-300"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-stone-300 text-xs font-semibold">
                {[
                  { id: 'all' as const, label: 'All SKUs' },
                  { id: 'low' as const, label: 'Low Stock (<110)' },
                  { id: 'bestseller' as const, label: 'Best Sellers' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setProductStockFilter(f.id)}
                    className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap ${
                      productStockFilter === f.id
                        ? 'bg-[#4E6E28] text-white'
                        : 'text-stone-600 hover:text-[#1E2418]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setProdForm(INITIAL_PRODUCT_FORM);
                setShowProductForm(!showProductForm);
              }}
              className="px-4 py-2 rounded-lg bg-[#4E6E28] hover:bg-[#3A531D] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>
                {showProductForm ? 'Close Product Editor' : 'Add New Product'}
              </span>
            </button>
          </div>

          {/* Product Studio Editor (Create / Edit SKU with Live Image Previews & File Upload) */}
          {showProductForm && (
            <form
              onSubmit={handleSaveProduct}
              className="bg-[#F7F4EB] p-6 rounded-xl border border-stone-300 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <h2 className="font-serif text-xl font-bold text-[#1E2418]">
                  {editingId
                    ? `Edit Product #${editingId}: ${prodForm.name}`
                    : 'Create New Sakshi Product'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowProductForm(false);
                    setEditingId(null);
                  }}
                  className="text-xs font-semibold text-stone-600 hover:text-[#1E2418] underline"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Product Title *
                    </label>
                    <input
                      required
                      value={prodForm.name}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, name: e.target.value })
                      }
                      placeholder="e.g. Sakshi Bio-Organic Multani Mitti Powder"
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Purity Subtitle / Tagline (Displayed on Card &amp; PDP)
                    </label>
                    <input
                      value={prodForm.subtitle}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, subtitle: e.target.value })
                      }
                      placeholder="e.g. 100% Pure Heat-Sterilized Fuller's Earth · For Scalp Detox & Glowing Face Pack"
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Category *
                    </label>
                    <select
                      value={prodForm.category}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, category: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        MRP (Rs.)
                      </label>
                      <input
                        type="number"
                        value={prodForm.mrp}
                        onChange={(e) =>
                          setProdForm({
                            ...prodForm,
                            mrp: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Sale (Rs.)
                      </label>
                      <input
                        type="number"
                        value={prodForm.salePrice}
                        onChange={(e) =>
                          setProdForm({
                            ...prodForm,
                            salePrice: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Stock
                      </label>
                      <input
                        type="number"
                        value={prodForm.stock}
                        onChange={(e) =>
                          setProdForm({
                            ...prodForm,
                            stock: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Shades (comma-separated)
                    </label>
                    <input
                      value={prodForm.shades}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, shades: e.target.value })
                      }
                      placeholder="Brown, Black, Burgundy"
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Pack Sizes (comma-separated)
                    </label>
                    <input
                      value={prodForm.sizes}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, sizes: e.target.value })
                      }
                      placeholder="100g Pouch, 250g Pouch, 500g Saver Pack"
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>

                  {/* Pack Image Path + Direct File Upload */}
                  <div className="bg-white p-3.5 rounded-xl border border-stone-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-[#1E2418]">
                        Default Pack Image
                      </label>
                      <label className="px-3 py-1 rounded-lg bg-[#4E6E28] hover:bg-[#3A531D] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingSlot === 'prod-form-pack'
                            ? 'Uploading...'
                            : 'Upload Pack Photo'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const url = await uploadImageFile(
                              file,
                              'products',
                              'prod-form-pack',
                              `product-pack-${Date.now()}`
                            );
                            if (url) {
                              setProdForm((prev) => ({
                                ...prev,
                                packImage: url,
                              }));
                              setStatusBanner({
                                type: 'success',
                                text: 'Pack image uploaded! Click Save Product to publish.',
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      value={prodForm.packImage}
                      onChange={(e) =>
                        setProdForm({ ...prodForm, packImage: e.target.value })
                      }
                      placeholder="/assets/products/... or https://..."
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-[#F7F4EB] text-xs"
                    />
                  </div>

                  {/* Hover Result Image Path + Direct File Upload */}
                  <div className="bg-white p-3.5 rounded-xl border border-stone-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-[#1E2418]">
                        Hover Result Image
                      </label>
                      <label className="px-3 py-1 rounded-lg bg-[#4E6E28] hover:bg-[#3A531D] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingSlot === 'prod-form-result'
                            ? 'Uploading...'
                            : 'Upload Result Photo'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const url = await uploadImageFile(
                              file,
                              'products',
                              'prod-form-result',
                              `product-result-${Date.now()}`
                            );
                            if (url) {
                              setProdForm((prev) => ({
                                ...prev,
                                resultImage: url,
                              }));
                              setStatusBanner({
                                type: 'success',
                                text: 'Hover result image uploaded! Click Save Product to publish.',
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      value={prodForm.resultImage}
                      onChange={(e) =>
                        setProdForm({
                          ...prodForm,
                          resultImage: e.target.value,
                        })
                      }
                      placeholder="/assets/products/... or https://..."
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-[#F7F4EB] text-xs"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Organic Ingredients List
                    </label>
                    <input
                      value={prodForm.ingredients}
                      onChange={(e) =>
                        setProdForm({
                          ...prodForm,
                          ingredients: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Product Description
                    </label>
                    <textarea
                      rows={2}
                      value={prodForm.description}
                      onChange={(e) =>
                        setProdForm({
                          ...prodForm,
                          description: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>
                </div>

                {/* Live Studio Card & Image Preview */}
                <div className="lg:col-span-4 bg-white p-4 rounded-xl border border-stone-200 flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
                      Live Card &amp; Hover Preview
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-[#F7F4EB] p-2 rounded-lg text-center">
                        <img
                          src={prodForm.packImage}
                          alt="Pack preview"
                          referrerPolicy="no-referrer"
                          className="h-28 w-full object-contain mx-auto"
                        />
                        <span className="text-[10px] font-semibold text-stone-600 block mt-1">
                          Default Pack
                        </span>
                      </div>
                      <div className="bg-[#F7F4EB] p-2 rounded-lg text-center">
                        <img
                          src={prodForm.resultImage}
                          alt="Result preview"
                          referrerPolicy="no-referrer"
                          className="h-28 w-full object-cover rounded mx-auto"
                        />
                        <span className="text-[10px] font-semibold text-[#4E6E28] block mt-1">
                          Hover Result
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-stone-100 text-xs space-y-1 tabular-nums">
                      <p className="font-bold text-[#1E2418] truncate">
                        {prodForm.name || 'Untitled Product'}
                      </p>
                      <p className="text-[#4E6E28] font-bold">
                        Rs. {prodForm.salePrice}.00{' '}
                        <span className="line-through text-stone-400 font-normal ml-1">
                          Rs. {prodForm.mrp}.00
                        </span>{' '}
                        · Save{' '}
                        {calculateSavePercent(prodForm.mrp, prodForm.salePrice)}
                        %
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prodForm.isBestSeller}
                        onChange={(e) =>
                          setProdForm({
                            ...prodForm,
                            isBestSeller: e.target.checked,
                          })
                        }
                      />
                      <span>Feature in Best Seller Collection</span>
                    </label>

                    <button
                      type="submit"
                      className="w-full bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold py-3 px-4 rounded-xl transition-colors text-xs sm:text-sm"
                    >
                      {editingId
                        ? 'Save Product Changes'
                        : 'Publish Product to Store'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* High-Density Catalog & Inventory Table with Direct Pack/Result Photo Upload */}
          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left tabular-nums">
                <thead className="bg-[#F7F4EB] text-stone-600 border-b border-stone-200 text-xs uppercase">
                  <tr>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Pack &amp; Hover Photos</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">MRP / Sale (NPR)</th>
                    <th className="py-3 px-4 text-center">Inventory Stock</th>
                    <th className="py-3 px-4 text-center">Best Seller</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => {
                    const savePct = calculateSavePercent(p.mrp, p.salePrice);
                    return (
                      <tr
                        key={p.id}
                        className="border-b border-stone-100 hover:bg-[#F7F4EB]/40"
                      >
                        <td className="py-3 px-4">
                          <p className="font-bold text-[#1E2418] line-clamp-1">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-stone-500">
                            {p.shades?.join(', ')} · {p.sizes?.join(', ')}
                          </p>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {/* Pack Image + Quick Upload */}
                            <div className="flex items-center gap-1.5 bg-[#F7F4EB] px-2 py-1 rounded-lg border border-stone-200">
                              <img
                                src={p.packImage}
                                alt={`${p.name} pack`}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 object-contain bg-white rounded p-0.5 shrink-0"
                              />
                              <label className="px-2 py-1 rounded bg-white hover:bg-[#4E6E28] hover:text-white text-[#1E2418] border border-stone-300 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors">
                                <Upload className="w-3 h-3" />
                                <span>
                                  {uploadingSlot === `prod-${p.id}-pack`
                                    ? 'Saving...'
                                    : 'Pack Img'}
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  aria-label={`Upload pack image for ${p.name}`}
                                  className="hidden"
                                  onChange={(e) =>
                                    handleQuickProductImageUpload(
                                      p,
                                      'pack',
                                      e.target.files?.[0]
                                    )
                                  }
                                />
                              </label>
                            </div>

                            {/* Result Image + Quick Upload */}
                            <div className="flex items-center gap-1.5 bg-[#F7F4EB] px-2 py-1 rounded-lg border border-stone-200">
                              <img
                                src={p.resultImage}
                                alt={`${p.name} result`}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 object-cover bg-white rounded shrink-0"
                              />
                              <label className="px-2 py-1 rounded bg-white hover:bg-[#4E6E28] hover:text-white text-[#1E2418] border border-stone-300 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors">
                                <Upload className="w-3 h-3" />
                                <span>
                                  {uploadingSlot === `prod-${p.id}-result`
                                    ? 'Saving...'
                                    : 'Hover Img'}
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  aria-label={`Upload hover result image for ${p.name}`}
                                  className="hidden"
                                  onChange={(e) =>
                                    handleQuickProductImageUpload(
                                      p,
                                      'result',
                                      e.target.files?.[0]
                                    )
                                  }
                                />
                              </label>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-medium text-stone-700 whitespace-nowrap">
                          {p.category}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <span className="line-through text-stone-400 mr-1.5">
                            Rs. {p.mrp}
                          </span>
                          <span className="font-bold text-[#4E6E28]">
                            Rs. {p.salePrice}
                          </span>
                          <span className="block text-[10px] text-stone-500">
                            Save {savePct}%
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Decrease stock of ${p.name} by 10`}
                              onClick={() =>
                                handleQuickProductPatch(p.id, {
                                  stock: Math.max(0, p.stock - 10),
                                })
                              }
                              className="px-2 py-1 rounded border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold"
                            >
                              -10
                            </button>
                            <span
                              className={`min-w-[56px] text-center font-bold text-xs px-2 py-1 rounded ${
                                p.stock < 110
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-emerald-50 text-[#4E6E28]'
                              }`}
                            >
                              {p.stock}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase stock of ${p.name} by 10`}
                              onClick={() =>
                                handleQuickProductPatch(p.id, {
                                  stock: p.stock + 10,
                                })
                              }
                              className="px-2 py-1 rounded border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold"
                            >
                              +10
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            aria-label={`Toggle best seller for ${p.name}`}
                            onClick={() =>
                              handleQuickProductPatch(p.id, {
                                isBestSeller: !(p.isBestSeller ?? true),
                              })
                            }
                            className="p-1.5 rounded-lg hover:bg-[#F7F4EB]"
                          >
                            <Star
                              className={`w-4 h-4 mx-auto ${
                                p.isBestSeller ?? true
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'text-stone-300'
                              }`}
                            />
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProduct(p)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#F7F4EB] hover:bg-[#4E6E28] hover:text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${p.name}`}
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS & DISPATCH */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F7F4EB] p-4 rounded-xl border border-stone-200">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="flex items-center bg-white rounded-lg px-3 py-2 border border-stone-300 w-full sm:w-64">
                <Search className="w-4 h-4 text-stone-400 mr-2 shrink-0" />
                <input
                  type="search"
                  aria-label="Search orders by ID, customer, phone, or city"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search Order ID, name, city..."
                  className="text-xs w-full focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-lg border border-stone-300 text-xs font-semibold">
                {[
                  'All',
                  'Confirmed (COD)',
                  'Processing',
                  'Dispatched',
                  'Delivered',
                  'Cancelled',
                ].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap ${
                      orderStatusFilter === st
                        ? 'bg-[#4E6E28] text-white'
                        : 'text-stone-600 hover:text-[#1E2418]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportOrdersCsv}
              className="px-4 py-2 rounded-lg bg-[#1E2418] hover:bg-stone-800 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Export Orders CSV</span>
            </button>
          </div>

          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left tabular-nums">
                <thead className="bg-[#F7F4EB] text-stone-600 border-b border-stone-200 text-xs uppercase">
                  <tr>
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Customer &amp; Phone</th>
                    <th className="py-3 px-4">Delivery City / Address</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4 text-right">Total (NPR)</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((o) => {
                    const isExpanded = expandedOrderId === o.id;
                    let parsedItems: any[] = [];
                    try {
                      parsedItems = JSON.parse(o.itemsJson || '[]');
                    } catch {
                      parsedItems = [];
                    }

                    return (
                      <React.Fragment key={o.id}>
                        <tr className="border-b border-stone-100 hover:bg-[#F7F4EB]/40">
                          <td className="py-3 px-4 font-bold text-[#1E2418]">
                            {o.id}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#1E2418]">
                              {o.customerName}
                            </p>
                            <p className="text-xs text-stone-500">{o.phone}</p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#1E2418]">
                              {o.city}
                            </p>
                            <p className="text-xs text-stone-500">
                              {o.address}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold">
                              {o.paymentMethod}
                            </span>
                            {o.couponCode && (
                              <span className="block text-[11px] text-[#4E6E28]">
                                Code: {o.couponCode}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-[#4E6E28]">
                            Rs. {o.total}.00
                          </td>
                          <td className="py-3 px-4">
                            <select
                              aria-label={`Update status for ${o.id}`}
                              value={o.status}
                              onChange={(e) =>
                                handleOrderPatch(o.id, {
                                  status: e.target.value,
                                })
                              }
                              className="border border-stone-300 rounded-lg px-2.5 py-1 text-xs bg-white font-semibold"
                            >
                              <option>Confirmed (COD)</option>
                              <option>Pending (ESEWA)</option>
                              <option>Pending (KHALTI)</option>
                              <option>Pending (FONEPAY)</option>
                              <option>Processing</option>
                              <option>Dispatched</option>
                              <option>Delivered</option>
                              <option>Cancelled</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                aria-label={`Toggle line items for order ${o.id}`}
                                onClick={() =>
                                  setExpandedOrderId(isExpanded ? null : o.id)
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-[#F7F4EB] hover:bg-[#EFECE1] text-xs font-semibold inline-flex items-center gap-1"
                              >
                                <span>Line Items ({parsedItems.length})</span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete order ${o.id}`}
                                onClick={() => handleDeleteOrder(o.id)}
                                className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-[#F7F4EB]/70 border-b border-stone-200">
                            <td colSpan={7} className="p-4">
                              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                {/* Line Items */}
                                <div className="lg:col-span-7 space-y-2">
                                  <p className="text-xs font-bold uppercase tracking-wider text-stone-600">
                                    Ordered Line Items ({o.id})
                                  </p>
                                  {parsedItems.length === 0 ? (
                                    <p className="text-xs text-stone-500">
                                      No line item breakdown recorded.
                                    </p>
                                  ) : (
                                    <div className="space-y-1.5">
                                      {parsedItems.map((item, idx) => {
                                        const title =
                                          item.name ||
                                          item.product?.name ||
                                          'Sakshi Product';
                                        const price =
                                          item.salePrice ||
                                          item.product?.salePrice ||
                                          0;
                                        return (
                                          <div
                                            key={idx}
                                            className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-stone-200 text-xs"
                                          >
                                            <div>
                                              <p className="font-bold text-[#1E2418]">
                                                {title}
                                              </p>
                                              <p className="text-stone-500">
                                                Shade: {item.selectedShade || 'Standard'}{' '}
                                                · Size: {item.selectedSize || 'Standard'}
                                              </p>
                                            </div>
                                            <div className="text-right font-bold text-[#4E6E28]">
                                              {item.quantity} × Rs. {price} = Rs.{' '}
                                              {item.quantity * price}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>

                                {/* Dispatch / Tracking Note & Customer WhatsApp */}
                                <div className="lg:col-span-5 space-y-3">
                                  <p className="text-xs font-bold uppercase tracking-wider text-stone-600">
                                    Dispatch Note &amp; Customer Notification
                                  </p>
                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      value={
                                        trackingNotes[o.id] ??
                                        o.trackingNote ??
                                        ''
                                      }
                                      onChange={(e) =>
                                        setTrackingNotes({
                                          ...trackingNotes,
                                          [o.id]: e.target.value,
                                        })
                                      }
                                      placeholder="Courier / Tracking # (e.g. Nepal Can Move #NCM-8821)"
                                      className="flex-1 px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleOrderPatch(o.id, {
                                          trackingNote:
                                            trackingNotes[o.id] ??
                                            o.trackingNote ??
                                            '',
                                        })
                                      }
                                      className="px-3 py-2 rounded-lg bg-[#4E6E28] text-white text-xs font-bold whitespace-nowrap"
                                    >
                                      Save Note
                                    </button>
                                  </div>

                                  <a
                                    href={`https://wa.me/${o.phone.replace(
                                      /[^0-9]/g,
                                      ''
                                    )}?text=${encodeURIComponent(
                                      `Namaste ${o.customerName}! Your Sakshi Mehendi Order #${o.id} (Rs. ${o.total}) status is now: ${o.status}. ${
                                        trackingNotes[o.id] || o.trackingNote
                                          ? `Dispatch Note: ${
                                              trackingNotes[o.id] ||
                                              o.trackingNote
                                            }`
                                          : ''
                                      }`
                                    )}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-full py-2 px-3 rounded-lg bg-white border border-[#4E6E28] text-[#4E6E28] hover:bg-[#4E6E28] hover:text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                                  >
                                    <span>Send Status Update via WhatsApp</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: WHOLESALE / B2B CRM */}
      {activeTab === 'inquiries' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F7F4EB] p-4 rounded-xl border border-stone-200">
            <div className="flex items-center bg-white rounded-lg px-3 py-2 border border-stone-300 w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 mr-2 shrink-0" />
              <input
                type="search"
                aria-label="Search B2B inquiries"
                value={inquirySearch}
                onChange={(e) => setInquirySearch(e.target.value)}
                placeholder="Search business, contact, phone..."
                className="text-xs w-full focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-lg border border-stone-300 text-xs font-semibold">
              {['All', 'New', 'Contacted', 'Quoted', 'Won'].map((stage) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setInquiryStageFilter(stage)}
                  className={`px-3 py-1 rounded transition-colors ${
                    inquiryStageFilter === stage
                      ? 'bg-[#4E6E28] text-white'
                      : 'text-stone-600 hover:text-[#1E2418]'
                  }`}
                >
                  {stage}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredInquiries.map((inq) => {
              const stage = inq.status || 'New';
              return (
                <div
                  key={inq.id}
                  className="bg-white p-5 rounded-xl border border-stone-200 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                >
                  <div className="lg:col-span-5 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#4E6E28]">
                        Lead #{inq.id}
                      </span>
                      <span className="text-stone-300">·</span>
                      <span className="text-xs text-stone-500">
                        Est. Volume: <strong>{inq.quantity}</strong>
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-[#1E2418]">
                      {inq.businessName}
                    </h3>
                    <p className="text-xs text-stone-700 font-medium">
                      Contact: {inq.name} · Phone/WhatsApp: {inq.phone}
                    </p>
                    {inq.message && (
                      <p className="text-xs text-stone-600 pt-1">
                        “{inq.message}”
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-4 flex gap-2">
                    <input
                      type="text"
                      value={inquiryNotes[inq.id] ?? inq.notes ?? ''}
                      onChange={(e) =>
                        setInquiryNotes({
                          ...inquiryNotes,
                          [inq.id]: e.target.value,
                        })
                      }
                      placeholder="Add B2B quote or MOQ note..."
                      className="flex-1 px-3 py-2 rounded-lg border border-stone-300 bg-[#F7F4EB] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleInquiryPatch(inq.id, {
                          notes: inquiryNotes[inq.id] ?? inq.notes ?? '',
                        })
                      }
                      className="px-3 py-2 rounded-lg bg-stone-800 text-white text-xs font-semibold whitespace-nowrap"
                    >
                      Save Note
                    </button>
                  </div>

                  <div className="lg:col-span-3 flex items-center justify-end gap-2">
                    <select
                      aria-label={`Pipeline stage for ${inq.businessName}`}
                      value={stage}
                      onChange={(e) =>
                        handleInquiryPatch(inq.id, { status: e.target.value })
                      }
                      className="border border-stone-300 rounded-lg px-2.5 py-2 text-xs font-bold bg-[#F7F4EB]"
                    >
                      <option value="New">New Lead</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Quoted">Quote Sent</option>
                      <option value="Won">Closed - Won</option>
                    </select>

                    <a
                      href={`https://wa.me/${inq.phone.replace(
                        /[^0-9]/g,
                        ''
                      )}?text=${encodeURIComponent(
                        `Namaste ${inq.name} (${inq.businessName}), thank you for your wholesale / white-label inquiry with Sakshi Mehendi® Nepal for ${inq.quantity}.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-lg bg-[#4E6E28] hover:bg-[#3A531D] text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>WhatsApp</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      aria-label={`Delete inquiry from ${inq.businessName}`}
                      onClick={() => handleDeleteInquiry(inq.id)}
                      className="p-2 text-red-700 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: COUPONS & PROMOTIONS */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddCoupon}
            className="lg:col-span-5 bg-[#F7F4EB] p-6 rounded-xl border border-stone-200 space-y-4 h-fit"
          >
            <h2 className="font-serif text-xl font-bold text-[#1E2418]">
              Create / Update Coupon Code
            </h2>
            <p className="text-xs text-stone-600">
              Create promotional discount codes for festive campaigns (Teej, Dashain, Bridal Season) or first-time D2C buyers.
            </p>

            <div>
              <label
                htmlFor="coupon-code-input"
                className="block text-xs font-bold text-stone-700 mb-1"
              >
                Coupon Code *
              </label>
              <input
                id="coupon-code-input"
                required
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                placeholder="e.g. TEEJ20 or BRIDAL15"
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-white text-sm uppercase font-bold"
              />
            </div>

            <div>
              <label
                htmlFor="coupon-discount-input"
                className="block text-xs font-bold text-stone-700 mb-1"
              >
                Discount Percentage (%) *
              </label>
              <input
                id="coupon-discount-input"
                type="number"
                min={1}
                max={90}
                required
                value={newCouponDiscount}
                onChange={(e) => setNewCouponDiscount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-white text-sm tabular-nums"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#4E6E28] hover:bg-[#3A531D] text-white font-bold py-3 rounded-xl transition-colors text-sm"
            >
              Save Discount Coupon
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-xl border border-stone-200 overflow-hidden">
            <div className="p-4 bg-[#F7F4EB] border-b border-stone-200">
              <h2 className="font-serif text-lg font-bold text-[#1E2418]">
                Configured Store Coupons ({adminData.coupons.length})
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left tabular-nums">
                <thead className="bg-stone-50 text-stone-500 border-b border-stone-200 text-xs uppercase">
                  <tr>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Discount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adminData.coupons.map((c) => (
                    <tr
                      key={c.code}
                      className="border-b border-stone-100 hover:bg-[#F7F4EB]/40"
                    >
                      <td className="py-3 px-4 font-bold text-[#1E2418]">
                        {c.code}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#4E6E28]">
                        {c.discountPercent}% OFF
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-semibold ${
                            c.active ? 'text-[#4E6E28]' : 'text-stone-400'
                          }`}
                        >
                          {c.active ? 'Active' : 'Paused'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleCoupon(c.code, !c.active)
                            }
                            className="px-3 py-1 rounded-lg border border-stone-300 hover:bg-[#F7F4EB] text-xs font-semibold"
                          >
                            {c.active ? 'Pause' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete coupon ${c.code}`}
                            onClick={() => handleDeleteCoupon(c.code)}
                            className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
