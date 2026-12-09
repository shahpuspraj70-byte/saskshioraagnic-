import type { Product, HeroSlide } from '../utils/commerce';

export const HAIR_CARE_CATEGORIES = [
  'Organic Mehendi',
  'Herbal Mehendi',
  'Ayurvedic Powders (100g)',
] as const;

export const SKIN_CARE_CATEGORIES = [
  'Multani Mitti (100g)',
  'Herbal Wax',
] as const;

export const CATEGORIES = [
  ...HAIR_CARE_CATEGORIES,
  ...SKIN_CARE_CATEGORIES,
] as const;

export const DEFAULT_INGREDIENTS =
  '100% Pure Organic Henna Leaves, Amla, Reetha, Shikakai, Indigo, Methi, Multani Mitti & Natural Honey Wax';

export const DEFAULT_CERTIFICATIONS = [
  '100% Organic',
  'Triple-Sifted Microfine',
  'Heat-Sterilized & Bacteria-Free',
  'Zero PPD · Zero Ammonia',
  'Cruelty-Free & Vegan',
];

export const DEFAULT_BENEFITS = [
  '100% Organic & Herbal formula for silky, shiny & naturally conditioned hair',
  'Zero ammonia, zero PPD, and zero synthetic chemicals',
  'Triple-sifted microfine powder for smooth lump-free paste and easy rinsing',
  'Trusted No.1 Brand in Nepal since 2006',
];

export const DEFAULT_HOW_TO_USE = [
  'Mix the required amount of Sakshi powder with lukewarm water (or black tea/curd) in a non-metallic bowl to form a smooth paste.',
  'Allow the paste to soak for 30 to 60 minutes for active botanical release.',
  'Apply evenly from roots to tips (or on cleansed face/skin for Multani Mitti) and leave on for 45–90 minutes.',
  'Rinse thoroughly with plain lukewarm water. Avoid harsh chemical shampoo for 24 hours.',
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: 1,
    slug: 'sakshi-organic-mehendi',
    name: 'Sakshi 100% Organic Mehendi (400g & 50g)',
    subtitle: '100% Pure Sojat & Himalayan Organic Henna with Premium Herbs · Available in 400g & 50g Packs',
    category: 'Organic Mehendi',
    mrp: 420,
    salePrice: 320,
    stock: 220,
    packImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031_43a9a173.webp',
    resultImage: '/assets/aistudio/Gemini_Generated_Image_sg1g5csg1g5csg1g_f4bcdb4d.webp',
    shades: ['100% Pure Organic Leaf'],
    sizes: ['400g Pack', '50g Pack'],
    sizePrices: {
      '400g Pack': { mrp: 420, salePrice: 320 },
      '50g Pack': { mrp: 75, salePrice: 55 },
    },
    description:
      'Our flagship 100% Organic Mehendi crafted from handpicked, shade-dried Sojat & Himalayan henna leaves with premium herbs. Triple-cloth sifted for deep hair conditioning, natural rich auburn-red color, cooling scalp therapy, and zero chemicals. Available in a 400g Family/Salon Pack and a convenient 50g Single-Use Pack.',
    benefits: [
      '100% Pure Organic Lawsonia Inermis leaves — zero PPD, zero ammonia, zero synthetic dye',
      'Available in 400g Family Pack (Rs. 320) and 50g Trial/Single Pack (Rs. 55)',
      'Deeply conditions hair shafts, cools the scalp, and imparts rich natural auburn shine',
      'Triple-sifted microfine texture mixes into a silky, lump-free paste in minutes',
    ],
    ingredients:
      '100% Pure Organic Lawsonia Inermis (Henna) Leaves & Premium Botanical Herbs — No Added Chemicals, No Ammonia',
    howToUse: [
      'Choose the 50g Pack for a single root touch-up/short hair application, or the 400g Pack for multiple full-length family sessions.',
      'Soak Sakshi 100% Organic Mehendi in lukewarm water or brewed tea water for 1–2 hours.',
      'Apply evenly on clean, oil-free hair from roots to ends and leave for 60 to 90 minutes.',
      'Rinse thoroughly with plain water for naturally conditioned, glossy hair.',
    ],
    isBestSeller: true,
    rating: 4.9,
    reviewCount: 640,
    unitPriceLabel: 'Rs. 0.80 / per g',
    certifications: DEFAULT_CERTIFICATIONS,
    specifications: {
      form: 'Triple-Sifted 100% Organic Henna Leaf Powder',
      suitableFor: 'All Hair Types, Grey Coverage & Cooling Scalp Therapy',
      shelfLife: '24 Months (Airtight Zip-Lock / Sealed Pouch)',
      netWeight: '400g Pack & 50g Pack',
      processing: '3-Stage Air-Classified Microfine Sieving & Heat-Sterilized',
      targetConcern: 'Natural Hair Color, Root Conditioning & Chemical-Free Shine',
    },
    diyRecipes: [
      {
        title: 'Rich Auburn Grey-Coverage Hair Pack (Using 50g or 400g Pack)',
        target: 'For Natural Auburn Tint & Silky Shine',
        steps: [
          'Mix 50g–100g of Sakshi 100% Organic Mehendi with warm black tea water and 1 tbsp Sakshi Amla Powder.',
          'Let it rest for 60 minutes, then apply from roots to tips.',
          'Rinse with plain water after 90 minutes; follow with Sakshi Indigo Powder next day for dark brown/black tones.',
        ],
      },
      {
        title: 'Cooling Scalp & Dandruff Control Conditioning Mask',
        target: 'For Dry, Frizzy Hair & Itchy Scalp',
        steps: [
          'Blend 4 tbsp Sakshi 100% Organic Mehendi with 2 tbsp fresh curd and 1 tbsp Sakshi Methi Powder.',
          'Apply across scalp and hair lengths for 45 minutes and rinse with plain water.',
        ],
      },
    ],
    reviews: [
      {
        author: 'Sushma Shrestha',
        city: 'Kathmandu',
        rating: 5,
        comment:
          'Having both 400g for home storage and 50g for quick travel touch-ups is so convenient! 100% pure organic quality.',
        date: '2 days ago',
      },
      {
        author: 'Binita Karki',
        city: 'Pokhara',
        rating: 5,
        comment:
          'Best organic mehendi in Nepal since 2006. Super fine powder that washes out effortlessly.',
        date: '1 week ago',
      },
    ],
  },
  {
    id: 2,
    slug: 'sakshi-herbal-mehendi',
    name: 'Sakshi 100% Herbal Mehendi (400g & 50g)',
    subtitle: '7-Herb Ayurvedic Hair Henna Powder with Amla, Shikakai, Reetha, Methi & Hibiscus · 400g & 50g',
    category: 'Herbal Mehendi',
    mrp: 460,
    salePrice: 350,
    stock: 210,
    packImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__1__903629fe.webp',
    resultImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__1__903629fe.webp',
    shades: ['Herbal 7-Botanical Blend'],
    sizes: ['400g Pack', '50g Pack'],
    sizePrices: {
      '400g Pack': { mrp: 460, salePrice: 350 },
      '50g Pack': { mrp: 85, salePrice: 65 },
    },
    description:
      'Sakshi 100% Herbal Hair Henna Powder combines pure organic henna leaves with Amla, Reetha, Shikakai, Methi, Hibiscus, Aloe Vera, and Brahmi. Specially formulated in 400g and 50g packs to arrest hair fall, cover premature greys naturally, and leave hair silky and voluminous.',
    benefits: [
      'Fortified with 7 revered Ayurvedic herbs (Henna, Amla, Shikakai, Reetha, Methi, Hibiscus & Brahmi)',
      'Available in 400g Family Value Pack (Rs. 350) and 50g Pocket Pack (Rs. 65)',
      'Strengthens weak hair roots, controls dandruff, and promotes thicker hair growth',
      '100% chemical-free herbal conditioning with rich dark-brownish auburn sheen',
    ],
    ingredients:
      'Organic Henna Leaves, Amla, Shikakai, Reetha, Methi (Fenugreek), Aloe Vera, Hibiscus, Brahmi, Green Tea',
    howToUse: [
      'Select the 50g Pack for a single herbal hair spa, or the 400g Pack for regular monthly family hair care.',
      'Mix Sakshi 100% Herbal Mehendi with lukewarm water into a smooth yogurt-like paste and soak for 45 minutes.',
      'Apply generously from scalp to hair tips and leave on for 60–90 minutes.',
      'Rinse thoroughly with plain water for soft, bouncy, herb-nourished hair.',
    ],
    isBestSeller: true,
    rating: 4.9,
    reviewCount: 585,
    unitPriceLabel: 'Rs. 0.88 / per g',
    certifications: DEFAULT_CERTIFICATIONS,
    specifications: {
      form: 'Triple-Sifted 7-Herb Ayurvedic Mehendi Powder',
      suitableFor: 'Hair Fall Control, Premature Greying & Weak Roots',
      shelfLife: '24 Months from Packaging',
      netWeight: '400g Pack & 50g Pack',
      processing: '3-Stage Microfine Sieving & Heat-Sterilized Botanical Blend',
      targetConcern: 'Root Strengthening, Dandruff Relief & Herbal Hair Conditioning',
    },
    diyRecipes: [
      {
        title: 'Complete 7-Herb Hair Fall & Root Strengthening Ritual',
        target: 'For Thinning Hair & Dandruff-Prone Scalp',
        steps: [
          'Soak 50g (1 small pack) or 100g from the 400g Sakshi Herbal Mehendi pack in warm water for 45 minutes.',
          'Massage onto roots and coat strands evenly for 60 minutes.',
          'Rinse with plain water; oil hair lightly the next evening before washing.',
        ],
      },
    ],
    reviews: [
      {
        author: 'Meera Adhikari',
        city: 'Lalitpur',
        rating: 5,
        comment:
          'The 400g pack lasts my whole family for months, and the 50g pack is perfect when travelling!',
        date: '3 days ago',
      },
    ],
  },
  {
    id: 3,
    slug: 'sakshi-amla-powder-100g',
    name: 'Sakshi Pure Amla Powder (100g)',
    subtitle: '100% Pure Shade-Dried Indian Gooseberry (Phyllanthus Emblica) · Vitamin-C Rich · 100g Pack',
    category: 'Ayurvedic Powders (100g)',
    mrp: 220,
    salePrice: 165,
    stock: 190,
    packImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__2__26439bd2.webp',
    resultImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__2__26439bd2.webp',
    shades: ['Pure Shade-Dried Amla (100g)'],
    sizes: ['100g Pack'],
    sizePrices: {
      '100g Pack': { mrp: 220, salePrice: 165 },
    },
    description:
      '100% pure, triple-sifted Sakshi Organic Amla (Indian Gooseberry) fruit powder in a 100g hygienic pack. Naturally rich in Vitamin C and bio-tannins to boost collagen at the hair follicles, prevent premature greying, darken henna tones naturally, and brighten dull skin.',
    benefits: [
      'Rich natural source of Vitamin C & antioxidants to slow premature hair greying',
      'Strengthens hair follicles from the root and adds natural volume & bounce',
      'Deepens Organic Mehendi stain into a richer, cooler brown shade when mixed together',
      '100g airtight pack — triple-sifted microfine, zero preservatives or fillers',
    ],
    ingredients:
      '100% Pure Organic Phyllanthus Emblica (Deseeded Amla Fruit) Powder',
    howToUse: [
      'For Hair Growth & Darkening: Mix 2–3 tbsp of Sakshi Amla Powder (100g) with warm water or blend directly into Sakshi Organic/Herbal Mehendi.',
      'Apply on scalp and hair lengths for 45 minutes, then rinse thoroughly with lukewarm water.',
      'For Vitamin-C Face Glow: Mix 1 tbsp Amla Powder with rose water and honey, apply for 10 minutes, and rinse.',
    ],
    isBestSeller: true,
    rating: 4.9,
    reviewCount: 412,
    unitPriceLabel: 'Rs. 1.65 / per g',
    certifications: DEFAULT_CERTIFICATIONS,
    specifications: {
      form: 'Triple-Sifted Microfine Botanical Fruit Powder',
      suitableFor: 'Premature Greying, Hair Fall Control & Scalp Detox',
      shelfLife: '24 Months',
      netWeight: '100g Pack',
      processing: 'Deseeded, Shade-Dried & 3-Stage Micro-Filtered',
      targetConcern: 'Follicle Strengthening, Melanin Support & Natural Shine',
    },
    diyRecipes: [
      {
        title: 'Amla + Shikakai + Reetha Classic Trio Hair Wash',
        target: 'For Chemical-Free Hair Cleansing & Root Strength',
        steps: [
          'Combine 1 tbsp each of Sakshi Amla Powder (100g), Reetha Powder (100g), and Shikakai Powder (100g) in 2 cups water.',
          'Simmer or soak in hot water for 30 minutes, cool, and massage gently into wet scalp and hair.',
          'Rinse clean with plain water for naturally voluminous, dandruff-free hair.',
        ],
      },
    ],
  },
  {
    id: 4,
    slug: 'sakshi-reetha-powder-100g',
    name: 'Sakshi Pure Reetha Powder (100g)',
    subtitle: '100% Pure Himalayan Soapnut (Sapindus Mukorossi) Fruit Powder · Gentle Cleanser · 100g Pack',
    category: 'Ayurvedic Powders (100g)',
    mrp: 220,
    salePrice: 165,
    stock: 185,
    packImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__3__28a03b9f.webp',
    resultImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__3__28a03b9f.webp',
    shades: ['Pure Soapnut Cleanser (100g)'],
    sizes: ['100g Pack'],
    sizePrices: {
      '100g Pack': { mrp: 220, salePrice: 165 },
    },
    description:
      '100% pure deseeded Sakshi Organic Reetha (Soapnut / Sapindus Mukorossi) fruit powder in a 100g pack. Enriched with natural saponins that gently cleanse excess scalp oil, sweat, and dandruff without stripping your hair’s natural moisture barrier or fading mehendi color.',
    benefits: [
      '100% sulphate-free & paraben-free natural foaming hair cleanser (plant saponins)',
      'Clears scalp buildup, excess sebum, and flaky dandruff while keeping hair soft',
      'Preserves Organic Mehendi & Indigo hair color longer than chemical shampoos',
      '100g triple-sifted microfine pack — safe for sensitive scalps and daily/weekly washes',
    ],
    ingredients:
      '100% Pure Organic Sapindus Mukorossi (Deseeded Reetha / Soapnut) Powder',
    howToUse: [
      'Mix 2–3 tbsp of Sakshi Pure Reetha Powder (100g) in warm water and let it steep for 20 minutes until lightly frothy.',
      'Massage the herbal infusion into wet scalp and hair lengths for 3–5 minutes.',
      'Rinse thoroughly with plain water (avoid contact with eyes). Pair with Amla & Shikakai for best results.',
    ],
    isBestSeller: true,
    rating: 4.8,
    reviewCount: 348,
    unitPriceLabel: 'Rs. 1.65 / per g',
    certifications: DEFAULT_CERTIFICATIONS,
    specifications: {
      form: 'Triple-Sifted Natural Saponin Fruit Powder',
      suitableFor: 'Oily Scalp, Dandruff Care & Post-Mehendi Hair Wash',
      shelfLife: '24 Months',
      netWeight: '100g Pack',
      processing: 'Deseeded, Sun-Dried & Triple-Cloth Filtered',
      targetConcern: 'Sulphate-Free Scalp Cleansing & Dandruff Control',
    },
  },
  {
    id: 5,
    slug: 'sakshi-shikakai-powder-100g',
    name: 'Sakshi Pure Shikakai Powder (100g)',
    subtitle: '100% Pure Acacia Concinna (“Fruit for Hair”) Conditioning & Detangling Powder · 100g Pack',
    category: 'Ayurvedic Powders (100g)',
    mrp: 230,
    salePrice: 175,
    stock: 195,
    packImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__4__1c41b158.webp',
    resultImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__4__1c41b158.webp',
    shades: ['Pure Acacia Concinna (100g)'],
    sizes: ['100g Pack'],
    sizePrices: {
      '100g Pack': { mrp: 230, salePrice: 175 },
    },
    description:
      'Revered in Ayurveda as “Fruit for the Hair”, Sakshi Pure Shikakai Powder (100g) boasts a naturally low pH that detangles knots, soothes itchy scalps, prevents split ends, and boosts silky mirror-like shine.',
    benefits: [
      'Naturally low-pH herbal conditioner & detangler that keeps hair cuticles smooth',
      'Reduces hair breakage, split ends, and comb tangles from the very first wash',
      'Soothes dry, itchy scalps and promotes strong, healthy hair roots',
      '100g microfine triple-sifted pack — ideal standalone or blended with Amla, Reetha & Mehendi',
    ],
    ingredients:
      '100% Pure Organic Acacia Concinna (Shikakai Pods) Powder',
    howToUse: [
      'Mix 2 tbsp Sakshi Pure Shikakai Powder (100g) with warm water (or combine with Amla & Reetha) to create a smooth herbal wash or mask.',
      'Apply on wet scalp and hair strands, leave for 10–15 minutes, and massage gently.',
      'Rinse thoroughly with plain water for tangle-free, silky hair.',
    ],
    isBestSeller: true,
    rating: 4.9,
    reviewCount: 376,
    unitPriceLabel: 'Rs. 1.75 / per g',
    certifications: DEFAULT_CERTIFICATIONS,
    specifications: {
      form: 'Triple-Sifted Microfine Pod Powder',
      suitableFor: 'Dry, Tangled, Frizzy Hair & Sensitive Scalps',
      shelfLife: '24 Months',
      netWeight: '100g Pack',
      processing: 'Triple-Sifted & Heat-Sterilized',
      targetConcern: 'Silky Detangling, Split-End Care & Scalp Conditioning',
    },
  },
  {
    id: 6,
    slug: 'sakshi-multani-mitti-powder-100g',
    name: 'Sakshi Pure Multani Mitti Powder (100g)',
    subtitle: '100% Pure Triple-Sifted Fuller’s Earth / Bentonite Clay for Skin Glow & Oil Control · 100g Pack',
    category: 'Multani Mitti (100g)',
    mrp: 195,
    salePrice: 145,
    stock: 240,
    packImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__6__813bd85d.webp',
    resultImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__6__813bd85d.webp',
    shades: ['Pure Mineral Fuller’s Earth (100g)'],
    sizes: ['100g Pack'],
    sizePrices: {
      '100g Pack': { mrp: 195, salePrice: 145 },
    },
    description:
      '100% pure, sun-dried and triple-sifted Sakshi Organic Multani Mitti (Fuller’s Earth / Bentonite Clay) in a 100g pack. Deeply draws out excess oil, blackheads, acne impurities, and stubborn sun tan from skin pores while cooling and tightening the complexion naturally.',
    benefits: [
      'Instantly absorbs excess sebum, unclogs pores, and calms active pimples & acne',
      'Fades stubborn sun tan, pigmentation, and uneven skin tone in 15 minutes',
      'Triple-sifted microfine clay glides smoothly on face, neck, and scalp without grit',
      '100g hygienic pack — 100% chemical-free, bleach-free, and fragrance-free mineral clay',
    ],
    ingredients:
      '100% Pure Natural Multani Mitti (Hydrated Aluminium Silicate / Bentonite Fuller’s Earth Clay)',
    howToUse: [
      'For Oily & Acne-Prone Skin: Mix 2 tbsp Sakshi Multani Mitti Powder (100g) with pure rose water into a smooth paste.',
      'For Dry / Bridal Glow Skin: Mix 2 tbsp Multani Mitti with raw milk, curd, or ½ tsp honey.',
      'Apply evenly on face and neck for 12–15 minutes until semi-dry, then rinse with cool water.',
    ],
    isBestSeller: true,
    rating: 4.9,
    reviewCount: 518,
    unitPriceLabel: 'Rs. 1.45 / per g',
    certifications: DEFAULT_CERTIFICATIONS,
    specifications: {
      form: 'Triple-Sifted Microfine Mineral Face & Scalp Clay',
      suitableFor: 'Oily, Acne-Prone, Tanned Skin & Scalp Oil Detox',
      shelfLife: '24 Months',
      netWeight: '100g Pack',
      processing: 'Sun-Dried, Heat-Sterilized & 3-Stage Air-Sifted',
      targetConcern: 'Oil Control, De-Tan Brightening, Pore Tightening & Acne Care',
    },
    diyRecipes: [
      {
        title: '15-Minute Rose Water Pore Detox & De-Tan Face Pack',
        target: 'For Oily, Acne-Prone & Sun-Tanned Skin',
        steps: [
          'Whisk 2 tbsp Sakshi Pure Multani Mitti Powder (100g) with chilled rose water.',
          'Apply an even layer across face and neck, avoiding the eye contour.',
          'Wash off with cool water after 12–15 minutes when semi-dry for matte, radiant skin.',
        ],
      },
    ],
  },
  {
    id: 7,
    slug: 'sakshi-indigo-powder-100g',
    name: 'Sakshi Pure Indigo Powder (100g)',
    subtitle: '100% Pure Organic Indigofera Tinctoria Leaf Powder for Natural Black & Brown Hair Color · 100g Pack',
    category: 'Ayurvedic Powders (100g)',
    mrp: 280,
    salePrice: 210,
    stock: 175,
    packImage: '/assets/aistudio/Gemini_Generated_Image_agjg47agjg47agjg_bd9ac941.webp',
    resultImage: '/assets/aistudio/Gemini_Generated_Image_agjg47agjg47agjg_bd9ac941.webp',
    shades: ['Natural Black / Deep Brown Tint (100g)'],
    sizes: ['100g Pack'],
    sizePrices: {
      '100g Pack': { mrp: 280, salePrice: 210 },
    },
    description:
      '100% pure shade-dried Sakshi Organic Indigo (Indigofera Tinctoria) leaf powder in a 100g pack. The safest botanical alternative to chemical hair dye—use alongside or after Sakshi 100% Organic Mehendi to achieve rich dark brown to lustrous jet-black grey coverage with zero PPD or ammonia.',
    benefits: [
      '100% botanical grey hair coverage in rich dark brown or natural jet-black shades',
      'Zero PPD, zero ammonia, zero peroxide — completely safe for dye-sensitive scalps',
      'Pairs seamlessly with Sakshi 100% Organic Mehendi (1-step or 2-step method)',
      '100g vacuum-fresh pack preserves peak natural indigotin leaf pigment',
    ],
    ingredients:
      '100% Pure Organic Indigofera Tinctoria (True Indigo) Shade-Dried Leaf Powder',
    howToUse: [
      'For Deep Brown (1-Step): Mix 50% Sakshi Organic Mehendi + 50% Sakshi Indigo Powder (100g) with warm water and apply for 90 minutes.',
      'For Jet Black (2-Step): Apply Sakshi Organic Mehendi first and rinse with water. Next, mix Sakshi Indigo Powder with warm water + a pinch of salt, wait 15 mins, and apply for 60–90 mins.',
      'Rinse with plain water only; wait 48 hours before shampooing for full black color oxidation.',
    ],
    isBestSeller: true,
    rating: 4.9,
    reviewCount: 445,
    unitPriceLabel: 'Rs. 2.10 / per g',
    certifications: DEFAULT_CERTIFICATIONS,
    specifications: {
      form: 'Triple-Sifted Microfine Botanical Dye Leaf Powder',
      suitableFor: '100% Grey Hair Coverage & Chemical-Dye Sensitive Scalps',
      shelfLife: '24 Months',
      netWeight: '100g Pack',
      processing: 'Shade-Dried & Triple-Cloth Micro-Filtered',
      targetConcern: 'Chemical-Free Natural Black & Dark Brown Hair Coloring',
    },
  },
  {
    id: 8,
    slug: 'sakshi-methi-powder-100g',
    name: 'Sakshi Pure Methi Powder (100g)',
    subtitle: '100% Pure Fenugreek (Trigonella Foenum-Graecum) Seed Powder for Hair Conditioning · 100g Pack',
    category: 'Ayurvedic Powders (100g)',
    mrp: 210,
    salePrice: 160,
    stock: 180,
    packImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__5__5f803341.webp',
    resultImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__5__5f803341.webp',
    shades: ['Pure Fenugreek Seed Protein (100g)'],
    sizes: ['100g Pack'],
    sizePrices: {
      '100g Pack': { mrp: 210, salePrice: 160 },
    },
    description:
      '100% pure finely milled Sakshi Organic Methi (Fenugreek / Trigonella Foenum-Graecum) seed powder in a 100g pack. Packed with plant proteins, nicotinic acid, and natural mucilage to stop hair fall, eliminate stubborn dandruff, and give dry hair an ultra-silky slip.',
    benefits: [
      'High in plant protein & nicotinic acid to arrest hair fall and stimulate thicker growth',
      'Natural plant mucilage provides intense slip and moisture when mixed into Mehendi packs',
      'Clears dry scalp flakes, dandruff, and postpartum or seasonal hair shedding',
      '100g triple-sifted microfine pack — rinses out smoothly with zero coarse grit',
    ],
    ingredients:
      '100% Pure Organic Trigonella Foenum-Graecum (Methi / Fenugreek Seed) Powder',
    howToUse: [
      'Soak 2–3 tbsp Sakshi Pure Methi Powder (100g) in warm water or curd for 1–2 hours until it forms a silky gel-paste.',
      'Apply on scalp and hair lengths (or blend 2 tbsp directly into your Sakshi Mehendi paste to prevent dryness).',
      'Leave on for 45 minutes and rinse thoroughly with lukewarm water.',
    ],
    isBestSeller: true,
    rating: 4.8,
    reviewCount: 334,
    unitPriceLabel: 'Rs. 1.60 / per g',
    certifications: DEFAULT_CERTIFICATIONS,
    specifications: {
      form: 'Triple-Sifted Microfine Fenugreek Seed Powder',
      suitableFor: 'Hair Fall, Dandruff, Dry & Brittle Hair Strands',
      shelfLife: '24 Months',
      netWeight: '100g Pack',
      processing: 'Cold-Milled to Preserve Natural Mucilage & Protein',
      targetConcern: 'Hair Fall Control, Dandruff Relief & Deep Protein Conditioning',
    },
  },
  {
    id: 9,
    slug: 'sakshi-honey-cold-wax',
    name: 'Sakshi Honey Cold Wax (Natural Hair Remover)',
    subtitle: '100% Natural Precision Honey Cold Wax for Arms, Underarms & Legs · Smooth Salon Finish',
    category: 'Herbal Wax',
    mrp: 320,
    salePrice: 245,
    stock: 165,
    packImage: '/assets/aistudio/Gemini_Generated_Image_ht8tonht8tonht8t_f5b6207e.webp',
    resultImage: '/assets/aistudio/Gemini_Generated_Image_ht8tonht8tonht8t_f5b6207e.webp',
    shades: ['Pure Honey & Chamomile Cold Wax'],
    sizes: ['300g Tin', '100g Pack'],
    sizePrices: {
      '300g Tin': { mrp: 320, salePrice: 245 },
      '100g Pack': { mrp: 150, salePrice: 115 },
    },
    description:
      'Sakshi Honey Cold Wax (LB No.1 Quality) is a 100% natural precision hair remover enriched with pure golden honey and soothing botanical extracts for arms, underarms, and legs. Gently removes unwanted hair from the root while exfoliating dead skin cells and leaving skin silky-smooth without heating burns.',
    benefits: [
      '100% natural precision honey formula for smooth hair removal on arms, underarms & legs',
      'Ready-to-use cold wax — gentle on sensitive skin with zero harsh chemical irritation',
      'Enriched with natural honey to moisturize, de-tan, and leave skin soft & glowing',
      'Removes short and stubborn hair from the root for up to 4 weeks of salon smoothness',
    ],
    ingredients:
      '100% Natural Honey, Sucrose, Lemon Juice Extract, Chamomile & Aqua',
    howToUse: [
      'Ensure skin on arms, underarms, or legs is clean, dry, and free of oils or lotions.',
      'Using a wooden spatula, spread a thin, even layer of Sakshi Honey Cold Wax in the direction of hair growth.',
      'Place a waxing strip firmly over the wax, rub smoothly, and pull back quickly against the direction of hair growth.',
      'Wipe skin with a damp towel and follow with rose water or Sakshi Multani Mitti soothing pack.',
    ],
    isBestSeller: true,
    rating: 4.9,
    reviewCount: 295,
    unitPriceLabel: 'Rs. 0.82 / per g',
    certifications: DEFAULT_CERTIFICATIONS,
    specifications: {
      form: '100% Natural Honey Cold Wax Tin',
      suitableFor: 'Arms, Underarms & Legs (All Skin Types)',
      shelfLife: '24 Months',
      netWeight: '300g Tin & 100g Pack',
      processing: 'Pure Filtered Honey & Lemon Cold-Processed Formula',
      targetConcern: 'Gentle Root Hair Removal, De-Tanning & Silky Skin',
    },
  },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    image: '/assets/aistudio/Gemini_Generated_Image_sg1g5csg1g5csg1g_f4bcdb4d.webp',
    packImage: '/assets/aistudio/Gemini_Generated_Image_sg1g5csg1g5csg1g_f4bcdb4d.webp',
    resultImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031_43a9a173.webp',
    kicker: 'Best Seller · No.1 Brand in Nepal Since 2006',
    scriptTitle: 'Pure Sojat & Himalayan Leaf',
    subtitle: 'Available in 400g Family Pack & 50g Pack',
    mainTitle: '100% Organic Mehendi',
    description:
      'Triple-sifted 100% pure organic mehendi powder with premium herbs in 400g and 50g packs for rich natural hair conditioning, cooling scalp therapy, and deep stain with zero chemicals.',
    offerMrp: 420,
    offerPrice: 320,
    theme: 'cream' as const,
    filterCategory: 'Organic Mehendi',
  },
  {
    id: 2,
    image: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__1__903629fe.webp',
    packImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__1__903629fe.webp',
    resultImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__5__5f803341.webp',
    kicker: 'Enriched with 7 Ayurvedic Herbs · Zero Ammonia · Zero PPD',
    scriptTitle: "Nepal's Favourite Hair Care",
    subtitle: 'Available in 400g Family Pack & 50g Pack',
    mainTitle: '100% Herbal Mehendi',
    description:
      'Blended with Organic Henna, Amla, Reetha, Shikakai, Methi, Hibiscus & Brahmi in 400g and 50g packs for silky, shiny hair and root nourishment.',
    offerMrp: 460,
    offerPrice: 350,
    theme: 'sage' as const,
    filterCategory: 'Herbal Mehendi',
  },
  {
    id: 3,
    image: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__2__26439bd2.webp',
    packImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__2__26439bd2.webp',
    resultImage: '/assets/aistudio/Gemini_Generated_Image_agjg47agjg47agjg_bd9ac941.webp',
    kicker: '100g Pure Single-Herb Powders · Triple-Sifted Microfine',
    scriptTitle: 'Complete Hair Care Ritual',
    subtitle: 'Net Wt. 100g Packs · Pure Botanicals',
    mainTitle: 'Amla, Reetha, Shikakai, Indigo & Methi',
    description:
      '100% pure 100g Ayurvedic hair care powders—Amla, Reetha, Shikakai, Indigo Leaf, and Methi (Fenugreek) for hair growth, natural black-brown color, and scalp detox.',
    offerMrp: 220,
    offerPrice: 165,
    theme: 'pistachio' as const,
    filterCategory: 'Ayurvedic Powders (100g)',
  },
  {
    id: 4,
    image: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__6__813bd85d.webp',
    packImage: '/assets/aistudio/pomelli_photoshoot_image_1_1_1031__6__813bd85d.webp',
    resultImage: '/assets/aistudio/Gemini_Generated_Image_ht8tonht8tonht8t_f5b6207e.webp',
    kicker: 'Pure Mineral Clay & Natural Honey Cold Wax · Skin Care',
    scriptTitle: 'Radiant Skin & Smooth Salon Finish',
    subtitle: 'Multani Mitti (100g) & Honey Cold Wax',
    mainTitle: 'Skin Care & Honey Cold Wax',
    description:
      '100% pure Multani Mitti (Bentonite Clay 100g) for instant oil control and de-tan glow, paired with Sakshi Honey Cold Wax for gentle root hair removal on arms, underarms & legs.',
    offerMrp: 195,
    offerPrice: 145,
    theme: 'maroon' as const,
    filterCategory: 'Skin Care',
  },
];

export const PRODUCT_FAQS = [
  {
    q: 'What pack sizes are available for Sakshi Organic Mehendi and Herbal Mehendi?',
    a: 'Our 2 main Mehendi products—Sakshi 100% Organic Mehendi and Sakshi 100% Herbal Mehendi—are both available in 400g Family/Salon Packs and 50g Single-Use/Travel Packs.',
  },
  {
    q: 'What is the pack weight for Amla, Reetha, Shikakai, Multani Mitti, Indigo, and Methi?',
    a: 'All six of our pure single-ingredient Ayurvedic & mineral powders—Amla, Reetha, Shikakai, Multani Mitti, Indigo, and Methi—come in standardized 100g airtight packs.',
  },
  {
    q: 'How can I use Indigo Powder (100g) with Sakshi Organic Mehendi for natural black hair?',
    a: 'Apply Sakshi 100% Organic Mehendi (50g or from the 400g pack) first and rinse with plain water. Then apply Sakshi Pure Indigo Powder (100g) mixed with warm water for 60 minutes to achieve chemical-free natural black coverage.',
  },
  {
    q: 'Do you deliver across all cities in Nepal and offer free shipping?',
    a: 'Yes! We offer FREE shipping on orders above Rs. 1,000 across Nepal including Kathmandu Valley, Pokhara, Biratnagar, Birgunj, Chitwan, Butwal, and Dharan with Cash on Delivery (COD), eSewa, Khalti, and Fonepay.',
  },
];
