import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSavePercent,
  calculateCartTotals,
  getProductPriceForSize,
  filterAndSortProducts,
  validateCheckoutForm,
  validateWholesaleInquiry,
  paymentProviders,
  type Product,
} from './commerce.ts';

const sampleProducts: Product[] = [
  {
    id: 1,
    slug: 'sakshi-organic-mehendi',
    name: 'Sakshi 100% Organic Mehendi (400g & 50g)',
    category: 'Organic Mehendi',
    mrp: 420,
    salePrice: 320,
    stock: 200,
    packImage: '/assets/products/sakshi-organic-mehendi-pack.webp',
    resultImage: '/assets/products/sakshi-organic-mehendi-result.webp',
    shades: ['100% Pure Organic Leaf'],
    sizes: ['400g Pack', '50g Pack'],
    sizePrices: {
      '400g Pack': { mrp: 420, salePrice: 320 },
      '50g Pack': { mrp: 75, salePrice: 55 },
    },
    description: '100% pure organic mehendi in 400g and 50g packs.',
    benefits: ['100% Organic'],
    ingredients: '100% Pure Organic Lawsonia Inermis Leaves',
    howToUse: ['Soak and apply'],
  },
  {
    id: 2,
    slug: 'sakshi-herbal-mehendi',
    name: 'Sakshi 100% Herbal Mehendi (400g & 50g)',
    category: 'Herbal Mehendi',
    mrp: 460,
    salePrice: 350,
    stock: 190,
    packImage: '/assets/products/sakshi-herbal-mehendi-pack.webp',
    resultImage: '/assets/products/sakshi-herbal-mehendi-result.webp',
    shades: ['Herbal 7-Botanical Blend'],
    sizes: ['400g Pack', '50g Pack'],
    sizePrices: {
      '400g Pack': { mrp: 460, salePrice: 350 },
      '50g Pack': { mrp: 85, salePrice: 65 },
    },
    description: '100% herbal mehendi in 400g and 50g packs.',
    benefits: ['7 Herbs'],
    ingredients: 'Henna, Amla, Reetha, Shikakai, Methi',
    howToUse: ['Soak and apply'],
  },
  {
    id: 6,
    slug: 'sakshi-multani-mitti-powder-100g',
    name: 'Sakshi Pure Multani Mitti Powder (100g)',
    category: 'Multani Mitti (100g)',
    mrp: 195,
    salePrice: 145,
    stock: 240,
    packImage: '/assets/products/sakshi-multani-mitti-powder-100g-pack.webp',
    resultImage: '/assets/products/sakshi-multani-mitti-powder-100g-result.webp',
    shades: ['Pure Mineral Fuller’s Earth (100g)'],
    sizes: ['100g Pack'],
    sizePrices: {
      '100g Pack': { mrp: 195, salePrice: 145 },
    },
    description: '100g pure Multani Mitti powder for skin care.',
    benefits: ['De-tan & oil control'],
    ingredients: 'Multani Mitti',
    howToUse: ['Mix with rose water'],
  },
];

test('calculateSavePercent computes accurate discount badge percentage', () => {
  assert.equal(calculateSavePercent(420, 320), 24);
  assert.equal(calculateSavePercent(75, 55), 27);
  assert.equal(calculateSavePercent(300, 300), 0);
});

test('getProductPriceForSize and calculateCartTotals compute accurate 400g, 50g, and 100g prices in NPR', () => {
  assert.deepEqual(getProductPriceForSize(sampleProducts[0], '400g Pack'), {
    mrp: 420,
    salePrice: 320,
  });
  assert.deepEqual(getProductPriceForSize(sampleProducts[0], '50g Pack'), {
    mrp: 75,
    salePrice: 55,
  });

  const items = [
    {
      product: sampleProducts[0],
      quantity: 2,
      selectedShade: '100% Pure Organic Leaf',
      selectedSize: '400g Pack', // 2 * 320 = 640
    },
    {
      product: sampleProducts[0],
      quantity: 1,
      selectedShade: '100% Pure Organic Leaf',
      selectedSize: '50g Pack', // 1 * 55 = 55
    },
    {
      product: sampleProducts[2],
      quantity: 1,
      selectedShade: 'Pure Mineral Fuller’s Earth (100g)',
      selectedSize: '100g Pack', // 1 * 145 = 145
    },
  ];
  // 640 + 55 + 145 = 840
  const withFirst10 = calculateCartTotals(items, 10);
  assert.equal(withFirst10.itemCount, 4);
  assert.equal(withFirst10.subtotal, 840);
  assert.equal(withFirst10.discountAmount, 84);
  assert.equal(withFirst10.grandTotal, 756);
});

test('filterAndSortProducts supports Hair Care (400g/50g Mehendi & 100g Herbs) and Skin Care (100g Multani Mitti)', () => {
  const hairCare = filterAndSortProducts(sampleProducts, 'Hair Care', '', 'popular');
  assert.equal(hairCare.length, 2);

  const skinCare = filterAndSortProducts(sampleProducts, 'Skin Care', '', 'popular');
  assert.equal(skinCare.length, 1);
  assert.equal(skinCare[0].slug, 'sakshi-multani-mitti-powder-100g');

  const sortedAsc = filterAndSortProducts(sampleProducts, 'All', '', 'price-asc');
  assert.equal(sortedAsc[0].salePrice, 145);
  assert.equal(sortedAsc[2].salePrice, 350);
});

test('paymentProviders generate valid eSewa HMAC, Khalti Paisa amount, and Fonepay SHA512 DV', () => {
  const req = {
    orderId: 'SAK-102030',
    amountNPR: 763,
    customerName: 'Sushma Shrestha',
    customerPhone: '9841234567',
    originUrl: 'http://localhost:3000',
  };

  const esewa = paymentProviders.ESEWA.initiate(req);
  assert.equal(esewa.provider, 'ESEWA');
  assert.equal(esewa.formFields.total_amount, '763.00');
  assert.ok(esewa.formFields.signature.length > 10);

  const khalti = paymentProviders.KHALTI.initiate(req);
  assert.equal(khalti.provider, 'KHALTI');
  assert.equal(khalti.payload.amount, 76300);

  const fonepay = paymentProviders.FONEPAY.initiate(req);
  assert.equal(fonepay.provider, 'FONEPAY');
  assert.equal(fonepay.dv.length, 128);
});

test('validateCheckoutForm and validateWholesaleInquiry reject empty inputs', () => {
  assert.equal(
    validateCheckoutForm({ customerName: '', phone: '9841000000', city: 'Kathmandu', address: 'Baneshwor' }).valid,
    false
  );
  assert.equal(
    validateCheckoutForm({ customerName: 'Aarav', phone: '9841234567', city: 'Kathmandu', address: 'New Baneshwor' }).valid,
    true
  );
  assert.equal(
    validateWholesaleInquiry({ name: 'Ramesh', businessName: 'Himalayan Mart', phone: '9851099999', quantity: '2000 pouches' }).valid,
    true
  );
});

test('computeAdminAnalytics and generateOrdersCsv compute accurate store KPIs and CSV rows', async () => {
  const { computeAdminAnalytics, generateOrdersCsv } = await import('./commerce.ts');
  const orders = [
    {
      id: 'SAK-1001',
      customerName: 'Sushma Shrestha',
      phone: '9841000000',
      address: 'Baneshwor',
      city: 'Kathmandu',
      itemsJson: '[]',
      subtotal: 700,
      discount: 70,
      total: 630,
      couponCode: 'FIRST10',
      paymentMethod: 'COD',
      status: 'Confirmed (COD)',
      createdAt: '2026-10-20T00:00:00.000Z',
    },
  ];
  const inquiries = [
    {
      id: 1,
      name: 'Rajesh',
      businessName: 'Nepal Herbals',
      phone: '9851000000',
      quantity: '5000',
      message: 'White-label',
      status: 'New' as const,
      createdAt: '2026-10-20T00:00:00.000Z',
    },
  ];
  const coupons = [{ code: 'FIRST10', discountPercent: 10, active: true }];

  const stats = computeAdminAnalytics(sampleProducts, orders, inquiries, coupons);
  assert.equal(stats.totalRevenue, 630);
  assert.equal(stats.validOrdersCount, 1);

  const csv = generateOrdersCsv(orders);
  assert.ok(csv.includes('SAK-1001'));
});

test('calculateUnitPriceLabel computes accurate unit price per gram for 400g, 50g, and 100g packs', async () => {
  const { calculateUnitPriceLabel } = await import('./commerce.ts');
  assert.equal(calculateUnitPriceLabel(320, '400g Pack'), 'Rs. 0.80 / per g');
  assert.equal(calculateUnitPriceLabel(55, '50g Pack'), 'Rs. 1.10 / per g');
  assert.equal(calculateUnitPriceLabel(165, '100g Pack'), 'Rs. 1.65 / per g');
});

test('resolveNearestNepalHub maps GPS coordinates to nearest Nepal delivery hub and formats map pin URL', async () => {
  const { resolveNearestNepalHub } = await import('./commerce.ts');
  const ktm = resolveNearestNepalHub(27.7172, 85.324, 'gps');
  assert.equal(ktm.city, 'Kathmandu');
  assert.ok(ktm.eta.includes('Same-Day'));
  assert.ok(ktm.mapUrl.includes('27.71720,85.32400'));

  const pkr = resolveNearestNepalHub(28.2096, 83.9856, 'gps');
  assert.equal(pkr.city, 'Pokhara');
  assert.equal(pkr.province, 'Gandaki Province');
});

test('validateCustomerReview validates author, city, rating, productSlug, and comment length', async () => {
  const { validateCustomerReview } = await import('./commerce.ts');
  assert.equal(
    validateCustomerReview({
      author: 'S',
      city: 'Kathmandu',
      rating: 5,
      productSlug: 'sakshi-organic-mehendi',
      comment: 'Amazing organic henna!',
    }).valid,
    false
  );
  assert.equal(
    validateCustomerReview({
      author: 'Sushma Shrestha',
      city: 'Kathmandu, Nepal',
      rating: 5,
      productSlug: 'sakshi-organic-mehendi',
      comment: 'Best 400g and 50g organic mehendi in Nepal!',
    }).valid,
    true
  );
});

test('generateRobotsTxt and generateLlmsTxt expose AI crawler permissions (ChatGPT, DeepSeek, Kimi) and structured catalog', async () => {
  const { generateRobotsTxt, generateLlmsTxt, generateStoreJsonLd } = await import('./commerce.ts');
  const robots = generateRobotsTxt('https://sakshimehendi.com.np');
  assert.ok(robots.includes('User-agent: GPTBot'));
  assert.ok(robots.includes('User-agent: OAI-SearchBot'));
  assert.ok(robots.includes('User-agent: DeepSeekBot'));
  assert.ok(robots.includes('User-agent: Kimi'));
  assert.ok(robots.includes('Allow: /'));

  const llms = generateLlmsTxt(sampleProducts, 'https://sakshimehendi.com.np', true);
  assert.ok(llms.includes('Sakshi 100% Organic Mehendi (400g & 50g)'));
  assert.ok(llms.includes('Sakshi Pure Multani Mitti Powder (100g)'));

  const jsonLd = generateStoreJsonLd(sampleProducts, [], 'https://sakshimehendi.com.np');
  assert.equal(jsonLd['@context'], 'https://schema.org');
  assert.ok(Array.isArray(jsonLd['@graph']));
});

test('generateProductSvg generates valid XML SVG without unescaped ampersands for all 8 products', async () => {
  const { generateProductSvg } = await import('./svgAssets.ts');
  const slugs = [
    'sakshi-organic-mehendi',
    'sakshi-herbal-mehendi',
    'sakshi-amla-powder-100g',
    'sakshi-reetha-powder-100g',
    'sakshi-shikakai-powder-100g',
    'sakshi-multani-mitti-powder-100g',
    'sakshi-indigo-powder-100g',
    'sakshi-methi-powder-100g',
  ];
  for (const slug of slugs) {
    for (const kind of ['pack', 'result'] as const) {
      const svg = generateProductSvg(slug, kind);
      assert.ok(svg.startsWith('<svg'), `${slug} ${kind} should start with <svg`);
      const unescapedAmpersand = /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/.test(svg);
      assert.equal(unescapedAmpersand, false, `${slug} ${kind} must not have unescaped &`);
    }
  }
});

test('all SEED_PRODUCTS and HERO_SLIDES map to existing uploaded image files in public/assets/aistudio', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { SEED_PRODUCTS, HERO_SLIDES } = await import('../data/seedData.ts');

  assert.equal(SEED_PRODUCTS.length, 9);
  for (const prod of SEED_PRODUCTS) {
    assert.ok(
      prod.packImage.startsWith('/assets/aistudio/'),
      `${prod.slug} packImage should use /assets/aistudio/`
    );
    const packDiskPath = path.join(process.cwd(), 'public', prod.packImage);
    assert.ok(
      fs.existsSync(packDiskPath),
      `Missing file on disk for ${prod.slug}: ${packDiskPath}`
    );

    const resultDiskPath = path.join(process.cwd(), 'public', prod.resultImage);
    assert.ok(
      fs.existsSync(resultDiskPath),
      `Missing result file on disk for ${prod.slug}: ${resultDiskPath}`
    );
  }

  for (const slide of HERO_SLIDES) {
    const heroDiskPath = path.join(process.cwd(), 'public', slide.image);
    assert.ok(
      fs.existsSync(heroDiskPath),
      `Missing hero slide file on disk: ${heroDiskPath}`
    );
  }
});

test('calculateCustomBundlePricing computes 15% savings for 1 Mehendi (400g) + 2 Ayurvedic Powders (100g)', async () => {
  const { calculateCustomBundlePricing } = await import('./commerce.ts');
  const { SEED_PRODUCTS } = await import('../data/seedData.ts');
  const organicMehendi = SEED_PRODUCTS.find((p) => p.slug === 'sakshi-organic-mehendi');
  const amla = SEED_PRODUCTS.find((p) => p.slug === 'sakshi-amla-powder-100g')!;
  const indigo = SEED_PRODUCTS.find((p) => p.slug === 'sakshi-indigo-powder-100g')!;

  // 320 + 165 + 210 = 695; 15% of 695 = 104; bundlePrice = 591
  const bundle = calculateCustomBundlePricing(organicMehendi, [amla, indigo], 15);
  assert.equal(bundle.regularTotal, 695);
  assert.equal(bundle.savingsAmount, 104);
  assert.equal(bundle.bundlePrice, 591);
  assert.equal(bundle.itemCount, 3);
});

test('sanitizeUserInput strips <script>, HTML tags, event handlers, and SQL/NoSQL injection operators', async () => {
  const { sanitizeUserInput } = await import('./commerce.ts');

  const xssAttempt = `<script>alert("xss")</script><img src=x onerror=alert(1)>Sakshi Organic Mehendi`;
  assert.equal(sanitizeUserInput(xssAttempt), 'Sakshi Organic Mehendi');

  const sqlAttempt = `Kathmandu'; DROP TABLE orders; -- UNION SELECT * FROM users`;
  const cleanSql = sanitizeUserInput(sqlAttempt);
  assert.equal(cleanSql.includes('DROP TABLE'), false);
  assert.equal(cleanSql.includes('UNION SELECT'), false);
  assert.equal(cleanSql.includes('--'), false);
  assert.equal(cleanSql.includes(';'), false);

  const noSqlAttempt = `{"$where": "this.password.length > 0", "$gt": "", "$ne": null}`;
  const cleanNoSql = sanitizeUserInput(noSqlAttempt);
  assert.equal(cleanNoSql.includes('$where'), false);
  assert.equal(cleanNoSql.includes('$gt'), false);
  assert.equal(cleanNoSql.includes('$ne'), false);
});

test('sanitizeAndValidateCartState resets tampered localStorage prices and discounts back to canonical catalog prices', async () => {
  const {
    sanitizeAndValidateCartState,
    calculateCartTotals,
    CANONICAL_CATALOG_PRICES,
  } = await import('./commerce.ts');
  const { SEED_PRODUCTS } = await import('../data/seedData.ts');

  // Verify canonical catalog prices match exact specification
  assert.equal(CANONICAL_CATALOG_PRICES['sakshi-organic-mehendi'].salePrice, 320);
  assert.equal(CANONICAL_CATALOG_PRICES['sakshi-herbal-mehendi'].salePrice, 350);
  assert.equal(CANONICAL_CATALOG_PRICES['sakshi-amla-powder-100g'].salePrice, 165);
  assert.equal(CANONICAL_CATALOG_PRICES['sakshi-reetha-powder-100g'].salePrice, 165);
  assert.equal(CANONICAL_CATALOG_PRICES['sakshi-shikakai-powder-100g'].salePrice, 175);
  assert.equal(CANONICAL_CATALOG_PRICES['sakshi-multani-mitti-powder-100g'].salePrice, 145);
  assert.equal(CANONICAL_CATALOG_PRICES['sakshi-indigo-powder-100g'].salePrice, 210);
  assert.equal(CANONICAL_CATALOG_PRICES['sakshi-methi-powder-100g'].salePrice, 160);
  assert.equal(CANONICAL_CATALOG_PRICES['sakshi-honey-cold-wax'].salePrice, 245);

  // Simulate DevTools tampering: setting Herbal Mehendi price to Rs. 1 and discountPercent to 99%
  const tamperedCart = [
    {
      product: {
        ...SEED_PRODUCTS[1],
        salePrice: 1,
        mrp: 2,
        sizePrices: {
          '400g Pack': { mrp: 2, salePrice: 1 },
          '50g Pack': { mrp: 2, salePrice: 1 },
        },
      },
      quantity: 2,
      selectedShade: 'Herbal 7-Botanical Blend',
      selectedSize: '400g Pack',
    },
    {
      product: {
        ...SEED_PRODUCTS[4], // Shikakai (canonical Rs. 175)
        salePrice: 5,
        sizePrices: { '100g Pack': { mrp: 10, salePrice: 5 } },
      },
      quantity: 1,
      selectedShade: 'Pure Pod Powder',
      selectedSize: '100g Pack',
    },
  ];

  const reconciled = sanitizeAndValidateCartState(
    tamperedCart,
    'FAKE99',
    99,
    SEED_PRODUCTS
  );

  assert.equal(reconciled.tampered, true);
  assert.equal(reconciled.couponCode, null);
  assert.equal(reconciled.discountPercent, 0);
  assert.equal(reconciled.cart[0].product.salePrice, 350);
  assert.equal(reconciled.cart[0].product.sizePrices?.['400g Pack'].salePrice, 350);
  assert.equal(reconciled.cart[1].product.salePrice, 175);

  const totals = calculateCartTotals(reconciled.cart, 99); // Even passing 99% directly is clamped to 0%
  // 2 * 350 + 1 * 175 = 875
  assert.equal(totals.subtotal, 875);
  assert.equal(totals.discountAmount, 0);
  assert.equal(totals.grandTotal, 875);
});

test('honeypot and 30-second submission cooldown block spam bots on Wholesale and Review forms', async () => {
  const {
    checkSubmissionCooldown,
    validateWholesaleInquiry,
    validateCustomerReview,
  } = await import('./commerce.ts');

  const now = 1_700_000_000_000;
  const cdBlocked = checkSubmissionCooldown(now - 10_000, 30_000, now);
  assert.equal(cdBlocked.allowed, false);
  assert.equal(cdBlocked.remainingSeconds, 20);

  const cdAllowed = checkSubmissionCooldown(now - 31_000, 30_000, now);
  assert.equal(cdAllowed.allowed, true);

  // Honeypot filled -> blocked
  assert.equal(
    validateWholesaleInquiry({
      name: 'Rajesh',
      businessName: 'Himalayan Store',
      phone: '9851000000',
      quantity: '1000',
      honeypot: 'http://spam-bot.example.com',
    }).valid,
    false
  );

  assert.equal(
    validateCustomerReview({
      author: 'Sushma',
      city: 'Kathmandu',
      rating: 5,
      productSlug: 'sakshi-organic-mehendi',
      comment: 'Wonderful organic henna powder!',
      honeypot: 'http://bot.example.com',
    }).valid,
    false
  );
});

test('Nepal #1 SEO dynamic meta, JSON-LD schema, and vercel.json headers are properly configured', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { getDynamicSeoMetadata, generateStoreJsonLd } = await import('./commerce.ts');
  const { SEED_PRODUCTS } = await import('../data/seedData.ts');

  const prodSeo = getDynamicSeoMetadata({
    product: SEED_PRODUCTS[0],
    siteUrl: 'https://sakshimehendi.com.np',
  });
  assert.ok(prodSeo.title.includes('Sakshi 100% Organic Mehendi'));
  assert.ok(prodSeo.canonicalUrl.includes('product=sakshi-organic-mehendi'));

  const jsonLd = generateStoreJsonLd(SEED_PRODUCTS, [], 'https://sakshimehendi.com.np');
  const graph = jsonLd['@graph'] as any[];
  const org = graph.find((n) => Array.isArray(n['@type']) && n['@type'].includes('LocalBusiness'));
  assert.ok(org, 'LocalBusiness schema must exist');
  assert.equal(org.name, 'Sakshi Organic Mehendi');
  assert.equal(org.priceRange, 'NPR 50 - NPR 350');
  assert.equal(org.telephone, '+977-9808302727');

  const catalog = graph.find((n) => n['@type'] === 'ItemList');
  assert.equal(catalog.numberOfItems, 9);

  const faq = graph.find((n) => n['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 3);
  assert.equal(
    faq.mainEntity[0].name,
    'Which is the best 100% organic chemical-free mehendi in Nepal?'
  );

  const vercelJson = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'vercel.json'), 'utf-8')
  );
  assert.equal(vercelJson.installCommand, 'npm install --legacy-peer-deps');
  const headerKeys = vercelJson.headers[0].headers.map((h: any) => h.key);
  assert.ok(headerKeys.includes('Content-Security-Policy'));
  assert.ok(headerKeys.includes('Strict-Transport-Security'));
  assert.ok(headerKeys.includes('X-Content-Type-Options'));
  assert.ok(headerKeys.includes('X-Frame-Options'));
  assert.ok(headerKeys.includes('Referrer-Policy'));
  assert.ok(headerKeys.includes('Permissions-Policy'));

  const pkgJson = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf-8')
  );
  assert.equal(pkgJson.devDependencies.esbuild, '^0.27.0');

  const npmrc = fs.readFileSync(path.join(process.cwd(), '.npmrc'), 'utf-8');
  assert.ok(npmrc.includes('legacy-peer-deps=true'));
});

test('Vercel Merchant CMS helper validates secret triggers, admin password, and canonical seed state', async () => {
  const {
    verifyAdminPassword,
    isSecretAdminTriggerQuery,
    createInitialCmsState,
  } = await import('./merchantCms.ts');

  assert.equal(verifyAdminPassword('sakshi2006'), true);
  assert.equal(verifyAdminPassword('wrong-pass'), false);

  assert.equal(isSecretAdminTriggerQuery('sakshi-admin'), true);
  assert.equal(isSecretAdminTriggerQuery('SAKSHI2006'), true);
  assert.equal(isSecretAdminTriggerQuery('organic mehendi'), false);

  const initial = createInitialCmsState();
  assert.equal(initial.products.length, 9);
  assert.equal(initial.heroSlides.length, 4);
  assert.ok(initial.coupons.some((c) => c.code === 'FIRST10'));
  assert.ok(initial.coupons.some((c) => c.code === 'BUNDLE15'));
});

test('PageSpeed image optimization: all SEED_PRODUCTS and HERO_SLIDES use WebP with 400w and 800w responsive variants under budget', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { SEED_PRODUCTS, HERO_SLIDES } = await import('../data/seedData.ts');
  const {
    upgradeToWebpUrl,
    getResponsiveSrcSet,
    getThumbnailWebpUrl,
  } = await import('./imageOptimization.ts');

  // Verify helper upgrades legacy .png paths to .webp and produces valid srcset
  assert.equal(
    upgradeToWebpUrl('/assets/aistudio/pomelli_photoshoot_image_1_1_1031_43a9a173.png'),
    '/assets/aistudio/pomelli_photoshoot_image_1_1_1031_43a9a173.webp'
  );
  assert.equal(
    getThumbnailWebpUrl('/assets/aistudio/pomelli_photoshoot_image_1_1_1031_43a9a173.png'),
    '/assets/aistudio/pomelli_photoshoot_image_1_1_1031_43a9a173-400w.webp'
  );
  const srcSet = getResponsiveSrcSet('/assets/aistudio/pomelli_photoshoot_image_1_1_1031_43a9a173.webp');
  assert.ok(srcSet?.includes('-320w.webp 320w'));
  assert.ok(srcSet?.includes('-400w.webp 400w'));
  assert.ok(srcSet?.includes('-480w.webp 480w'));
  assert.ok(srcSet?.includes('-640w.webp 640w'));
  assert.ok(srcSet?.includes('-800w.webp 800w'));

  const uniqueAssets = new Set<string>();
  for (const p of SEED_PRODUCTS) {
    assert.ok(p.packImage.endsWith('.webp'), `${p.slug} packImage must be .webp`);
    assert.ok(p.resultImage.endsWith('.webp'), `${p.slug} resultImage must be .webp`);
    uniqueAssets.add(p.packImage);
    uniqueAssets.add(p.resultImage);
  }
  for (const s of HERO_SLIDES) {
    assert.ok(s.image.endsWith('.webp'), `Hero slide ${s.id} image must be .webp`);
    uniqueAssets.add(s.image);
    if (s.packImage) uniqueAssets.add(s.packImage);
    if (s.resultImage) uniqueAssets.add(s.resultImage);
  }

  let total400wBytes = 0;
  let total800wBytes = 0;
  for (const assetUrl of uniqueAssets) {
    const baseDisk = path.join(process.cwd(), 'public', assetUrl);
    const w320Disk = path.join(process.cwd(), 'public', assetUrl.replace(/\.webp$/, '-320w.webp'));
    const w400Disk = path.join(process.cwd(), 'public', assetUrl.replace(/\.webp$/, '-400w.webp'));
    const w480Disk = path.join(process.cwd(), 'public', assetUrl.replace(/\.webp$/, '-480w.webp'));
    const w640Disk = path.join(process.cwd(), 'public', assetUrl.replace(/\.webp$/, '-640w.webp'));
    const w800Disk = path.join(process.cwd(), 'public', assetUrl.replace(/\.webp$/, '-800w.webp'));

    assert.ok(fs.existsSync(baseDisk), `Missing base WebP: ${baseDisk}`);
    assert.ok(fs.existsSync(w320Disk), `Missing 320w WebP: ${w320Disk}`);
    assert.ok(fs.existsSync(w400Disk), `Missing 400w WebP: ${w400Disk}`);
    assert.ok(fs.existsSync(w480Disk), `Missing 480w WebP: ${w480Disk}`);
    assert.ok(fs.existsSync(w640Disk), `Missing 640w WebP: ${w640Disk}`);
    assert.ok(fs.existsSync(w800Disk), `Missing 800w WebP: ${w800Disk}`);
    assert.equal(fs.statSync(baseDisk).size, fs.statSync(w800Disk).size);

    total400wBytes += fs.statSync(w400Disk).size;
    total800wBytes += fs.statSync(w800Disk).size;
  }

  // Total 400w WebP payload across all 10 images must be < 250 KiB (actual ~147 KiB, down from 31,297 KiB!)
  assert.ok(
    total400wBytes < 250 * 1024,
    `Expected total 400w WebP < 250 KiB, got ${Math.round(total400wBytes / 1024)} KiB`
  );
  // Total 800w WebP payload across all 10 images must be < 700 KiB (actual ~406 KiB, down from 31,297 KiB!)
  assert.ok(
    total800wBytes < 700 * 1024,
    `Expected total 800w WebP < 700 KiB, got ${Math.round(total800wBytes / 1024)} KiB`
  );
});

test('AI Product Discovery & Smart Discovery: Schema.org Product/WebSite/Organization, robots.txt GPTBot separation, sitemap.xml, descriptive alt text, and price/category/sort filters', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    filterAndSortProducts,
    getDescriptiveProductAlt,
    generateRobotsTxt,
    generateSitemapXml,
    generateStoreJsonLd,
    DEFAULT_SITE_URL,
  } = await import('./commerce.ts');
  const { SEED_PRODUCTS } = await import('../data/seedData.ts');

  assert.equal(DEFAULT_SITE_URL, 'https://saskshioraagnic-zkvy.vercel.app');

  // 1. Verify descriptive alt text contains product name, brand, weight, and ingredients
  const altPack = getDescriptiveProductAlt(SEED_PRODUCTS[0], 'pack');
  assert.ok(altPack.includes('Sakshi 100% Organic Mehendi'));
  assert.ok(altPack.includes('Sakshi Organic'));
  assert.ok(altPack.includes('400g Pack'));

  // 2. Verify discovery category filters: Herbal Powders (6 items), Natural Beauty (4 items), Best Sellers, New Arrivals
  const herbalPowders = filterAndSortProducts(
    SEED_PRODUCTS,
    'Herbal Powders',
    '',
    'popular',
    'all'
  );
  assert.equal(herbalPowders.length, 6);

  const naturalBeauty = filterAndSortProducts(
    SEED_PRODUCTS,
    'Natural Beauty',
    '',
    'popular',
    'all'
  );
  assert.equal(naturalBeauty.length, 5);

  // 3. Verify price range filters
  const under175 = filterAndSortProducts(
    SEED_PRODUCTS,
    'All',
    '',
    'price-asc',
    'under-175'
  );
  assert.ok(under175.length > 0);
  assert.ok(under175.every((p) => p.salePrice <= 175));

  const midPrice = filterAndSortProducts(
    SEED_PRODUCTS,
    'All',
    '',
    'price-asc',
    '175-250'
  );
  assert.ok(midPrice.length > 0);
  assert.ok(midPrice.every((p) => p.salePrice >= 175 && p.salePrice <= 250));

  const over250 = filterAndSortProducts(
    SEED_PRODUCTS,
    'All',
    '',
    'price-desc',
    'over-250'
  );
  assert.equal(over250.length, 2); // Organic Mehendi (320) & Herbal Mehendi (350)

  // 4. Verify sorting modes: rating-desc and newest
  const ratingSorted = filterAndSortProducts(
    SEED_PRODUCTS,
    'All',
    '',
    'rating-desc',
    'all'
  );
  assert.equal(ratingSorted.length, 9);
  assert.ok((ratingSorted[0].reviewCount ?? 0) >= (ratingSorted[8].reviewCount ?? 0));

  const newestSorted = filterAndSortProducts(
    SEED_PRODUCTS,
    'All',
    '',
    'newest',
    'all'
  );
  assert.equal(newestSorted[0].slug, 'sakshi-honey-cold-wax');

  // 5. Verify robots.txt separates search crawlers (OAI-SearchBot, Googlebot, Bingbot) from GPTBot and blocks private admin routes
  const robotsDisk = fs.readFileSync(
    path.join(process.cwd(), 'public', 'robots.txt'),
    'utf-8'
  );
  const robotsGen = generateRobotsTxt();
  for (const r of [robotsDisk, robotsGen]) {
    assert.ok(r.includes('User-agent: OAI-SearchBot'));
    assert.ok(r.includes('User-agent: Googlebot'));
    assert.ok(r.includes('User-agent: Bingbot'));
    assert.ok(r.includes('Section 2: OpenAI Model Training Crawler (Kept Separate from OAI-SearchBot)'));
    assert.ok(r.includes('User-agent: GPTBot'));
    assert.ok(r.includes('Disallow: /admin'));
    assert.ok(r.includes('Sitemap: https://saskshioraagnic-zkvy.vercel.app/sitemap.xml'));
  }

  // 6. Verify XML sitemap includes all 9 product canonical URLs
  const sitemapDisk = fs.readFileSync(
    path.join(process.cwd(), 'public', 'sitemap.xml'),
    'utf-8'
  );
  const sitemapGen = generateSitemapXml(SEED_PRODUCTS);
  for (const prod of SEED_PRODUCTS) {
    const expectedUrl = `https://saskshioraagnic-zkvy.vercel.app/?product=${prod.slug}`;
    assert.ok(sitemapDisk.includes(expectedUrl), `public/sitemap.xml missing ${expectedUrl}`);
    assert.ok(sitemapGen.includes(expectedUrl), `generateSitemapXml missing ${expectedUrl}`);
  }

  // 7. Verify Schema.org JSON-LD contains Organization, WebSite SearchAction, and all 9 Product items with required AI discovery fields
  const jsonLd = generateStoreJsonLd(SEED_PRODUCTS, []);
  const graph = jsonLd['@graph'] as any[];
  const websiteNode = graph.find((n) => n['@type'] === 'WebSite');
  assert.ok(websiteNode, 'WebSite schema must exist');
  assert.equal(websiteNode.potentialAction['@type'], 'SearchAction');

  const itemListNode = graph.find((n) => n['@type'] === 'ItemList');
  assert.equal(itemListNode.itemListElement.length, 9);
  for (const entry of itemListNode.itemListElement) {
    const item = entry.item;
    assert.equal(item['@type'], 'Product');
    assert.ok(item.sku.startsWith('sakshi-'));
    assert.ok(item.url.startsWith('https://saskshioraagnic-zkvy.vercel.app/?product='));
    assert.equal(item.brand.name, 'Sakshi Organic Mehendi');
    assert.ok(item.material.length > 5, 'Verified ingredients (material) must be present');
    assert.equal(item.offers.priceCurrency, 'NPR');
    assert.equal(item.offers.availability, 'https://schema.org/InStock');
  }
});

test('Agent Discoverability: llms.txt follows llmstxt.org recommendations and .well-known/ard.json conforms to ARD v0.91 schema', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { generateLlmsTxt, generateArdManifest, DEFAULT_SITE_URL } = await import('./commerce.ts');
  const { SEED_PRODUCTS } = await import('../data/seedData.ts');

  const llmsDisk = fs.readFileSync(path.join(process.cwd(), 'public', 'llms.txt'), 'utf-8');
  const llmsGen = generateLlmsTxt(SEED_PRODUCTS, DEFAULT_SITE_URL, false);
  assert.equal(llmsDisk, llmsGen);

  const lines = llmsDisk.split('\n');
  assert.ok(lines[0].startsWith('# '), 'llms.txt must start with an H1 heading');
  assert.ok(
    lines.some((l) => l.startsWith('> ')),
    'llms.txt must include a blockquote summary'
  );

  // Every non-empty line inside any H2 section must be a valid Markdown link list item: - [Name](url): description
  let insideH2 = false;
  let linkCount = 0;
  for (const line of lines) {
    if (line.startsWith('## ')) {
      insideH2 = true;
      continue;
    }
    if (insideH2 && line.trim().length > 0) {
      assert.match(
        line,
        /^- \[[^\]]+\]\(https?:\/\/[^)]+\)(?:: .+)?$/,
        `H2 section line must be a valid llmstxt.org Markdown link item: ${line}`
      );
      linkCount++;
    }
  }
  assert.ok(linkCount >= 15, `Expected at least 15 Markdown links in llms.txt, got ${linkCount}`);

  // Validate ARD v0.91 manifest on disk and from generator
  const ardDiskRaw = fs.readFileSync(
    path.join(process.cwd(), 'public', '.well-known', 'ard.json'),
    'utf-8'
  );
  const ardDisk = JSON.parse(ardDiskRaw);
  const ardGen = generateArdManifest(DEFAULT_SITE_URL);
  assert.deepEqual(ardDisk, ardGen);
  assert.equal(ardDisk.specVersion, '0.91');
  assert.ok(Array.isArray(ardDisk.entries) && ardDisk.entries.length >= 1);

  for (const entry of ardDisk.entries) {
    assert.match(
      entry.identifier,
      /^urn:air:saskshioraagnic-zkvy\.vercel\.app:[a-z0-9_-]+:[a-z0-9_-]+$/
    );
    assert.ok(typeof entry.displayName === 'string' && entry.displayName.length > 3);
    assert.ok(typeof entry.type === 'string' && entry.type.includes('/'));
    assert.ok(typeof entry.url === 'string' && entry.url.startsWith('https://'));
    assert.equal('data' in entry, false, 'ARD entry must not define both url and data');
    assert.ok(
      Array.isArray(entry.representativeQueries) &&
        entry.representativeQueries.length >= 2 &&
        entry.representativeQueries.length <= 5
    );
  }
});




