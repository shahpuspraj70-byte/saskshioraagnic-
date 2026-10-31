export interface ProductVisualTheme {
  pouchDark: string;
  pouchMid: string;
  pouchLight: string;
  labelAccent: string;
  powderOuter: string;
  powderInner: string;
  powderHighlight: string;
  productLabel: string;
  subLabel: string;
  weightBadge: string;
  herbCallout: string;
  bottomTagline: string;
  isDualPack: boolean;
  isSkinCare: boolean;
  botanicalType:
    | 'organic-henna'
    | 'herbal-henna'
    | 'amla'
    | 'reetha'
    | 'shikakai'
    | 'multani'
    | 'indigo'
    | 'methi';
}

function getThemeForSlug(slug: string): ProductVisualTheme {
  const isHerbalMehendi = slug.includes('herbal-mehendi');
  const isAmla = slug.includes('amla');
  const isReetha = slug.includes('reetha');
  const isShikakai = slug.includes('shikakai');
  const isMultani = slug.includes('multani');
  const isIndigo = slug.includes('indigo');
  const isMethi = slug.includes('methi');

  if (isMultani) {
    return {
      pouchDark: '#6E4212',
      pouchMid: '#9C641C',
      pouchLight: '#C88A36',
      labelAccent: '#8F5815',
      powderOuter: '#C49A58',
      powderInner: '#E6C78B',
      powderHighlight: '#F7E7C4',
      productLabel: 'PURE MULTANI MITTI',
      subLabel: 'FULLER’S EARTH MINERAL CLAY',
      weightBadge: 'NET WT. 100g',
      herbCallout: '100% Pure Sun-Dried Fuller’s Earth Clay',
      bottomTagline: 'Instant Oil Control • De-Tan • Bridal Skin Glow',
      isDualPack: false,
      isSkinCare: true,
      botanicalType: 'multani',
    };
  }

  if (isIndigo) {
    return {
      pouchDark: '#13243B',
      pouchMid: '#213B5E',
      pouchLight: '#365B8C',
      labelAccent: '#1D3557',
      powderOuter: '#1D3C4F',
      powderInner: '#2C5970',
      powderHighlight: '#487E99',
      productLabel: 'PURE INDIGO POWDER',
      subLabel: 'INDIGOFERA TINCTORIA LEAF',
      weightBadge: 'NET WT. 100g',
      herbCallout: '100% Pure Shade-Dried Indigo Leaves',
      bottomTagline: 'Natural Jet-Black &amp; Deep Brown Hair Color',
      isDualPack: false,
      isSkinCare: false,
      botanicalType: 'indigo',
    };
  }

  if (isAmla) {
    return {
      pouchDark: '#234714',
      pouchMid: '#3B6E22',
      pouchLight: '#599439',
      labelAccent: '#34631D',
      powderOuter: '#6E502B',
      powderInner: '#8F6B3D',
      powderHighlight: '#B08956',
      productLabel: 'PURE AMLA POWDER',
      subLabel: 'INDIAN GOOSEBERRY • VITAMIN C',
      weightBadge: 'NET WT. 100g',
      herbCallout: '100% Pure Deseeded Shade-Dried Amla',
      bottomTagline: 'Root Strength • Grey Control • Natural Volume',
      isDualPack: false,
      isSkinCare: false,
      botanicalType: 'amla',
    };
  }

  if (isReetha) {
    return {
      pouchDark: '#472D14',
      pouchMid: '#6E4B26',
      pouchLight: '#94683A',
      labelAccent: '#63411F',
      powderOuter: '#785432',
      powderInner: '#9B7047',
      powderHighlight: '#BD9268',
      productLabel: 'PURE REETHA POWDER',
      subLabel: 'HIMALAYAN SOAPNUT CLEANSER',
      weightBadge: 'NET WT. 100g',
      herbCallout: '100% Pure Natural Saponin Fruit Pods',
      bottomTagline: 'Gentle Sulphate-Free Wash • Dandruff Care',
      isDualPack: false,
      isSkinCare: false,
      botanicalType: 'reetha',
    };
  }

  if (isShikakai) {
    return {
      pouchDark: '#3B2211',
      pouchMid: '#5C3A21',
      pouchLight: '#825534',
      labelAccent: '#52321B',
      powderOuter: '#59361C',
      powderInner: '#784B2A',
      powderHighlight: '#99653F',
      productLabel: 'PURE SHIKAKAI POWDER',
      subLabel: 'ACACIA CONCINNA • FRUIT FOR HAIR',
      weightBadge: 'NET WT. 100g',
      herbCallout: '100% Pure Low-pH Conditioning Pods',
      bottomTagline: 'Silky Detangling • Split-End Care • Mirror Shine',
      isDualPack: false,
      isSkinCare: false,
      botanicalType: 'shikakai',
    };
  }

  if (isMethi) {
    return {
      pouchDark: '#784E0B',
      pouchMid: '#A87019',
      pouchLight: '#CF922D',
      labelAccent: '#966212',
      powderOuter: '#B58224',
      powderInner: '#DBA53A',
      powderHighlight: '#F2C668',
      productLabel: 'PURE METHI POWDER',
      subLabel: 'FENUGREEK SEED PROTEIN',
      weightBadge: 'NET WT. 100g',
      herbCallout: '100% Pure Cold-Milled Fenugreek Seeds',
      bottomTagline: 'Deep Protein Mask • Stops Hair Fall &amp; Dandruff',
      isDualPack: false,
      isSkinCare: false,
      botanicalType: 'methi',
    };
  }

  if (isHerbalMehendi) {
    return {
      pouchDark: '#193B17',
      pouchMid: '#2D5A27',
      pouchLight: '#467E3E',
      labelAccent: '#254F20',
      powderOuter: '#2F5222',
      powderInner: '#467333',
      powderHighlight: '#63964B',
      productLabel: '100% HERBAL MEHENDI',
      subLabel: 'ENRICHED WITH 7 AYURVEDIC HERBS',
      weightBadge: '400g &amp; 50g PACKS',
      herbCallout: 'Henna • Amla • Reetha • Shikakai • Methi • Brahmi',
      bottomTagline: 'Silky &amp; Shiny Hair • Root Nourishment • No Chemical',
      isDualPack: true,
      isSkinCare: false,
      botanicalType: 'herbal-henna',
    };
  }

  return {
    pouchDark: '#2A4013',
    pouchMid: '#4E6E28',
    pouchLight: '#6B913B',
    labelAccent: '#3E591E',
    powderOuter: '#3B591E',
    powderInner: '#557A2E',
    powderHighlight: '#749E44',
    productLabel: '100% ORGANIC MEHENDI',
    subLabel: 'PURE SOJAT &amp; HIMALAYAN HENNA LEAF',
    weightBadge: '400g &amp; 50g PACKS',
    herbCallout: '100% Pure Triple-Sifted Lawsonia Inermis',
    bottomTagline: 'Rich Auburn Conditioning • Cooling Scalp • Zero PPD',
    isDualPack: true,
    isSkinCare: false,
    botanicalType: 'organic-henna',
  };
}

function renderBotanicalGarnish(type: ProductVisualTheme['botanicalType']): string {
  switch (type) {
    case 'multani':
      return `
        <!-- Raw Fuller's Earth Clay Chunks & Fresh Rose Petals -->
        <g transform="translate(58, 445)">
          <ellipse cx="62" cy="62" rx="64" ry="15" fill="#1E2418" opacity="0.16"/>
          <polygon points="18,52 38,26 76,24 94,48 78,64 28,62" fill="#D8B377" stroke="#A67E43" stroke-width="1.5"/>
          <polygon points="56,58 74,34 108,36 118,56 92,68" fill="#E6C892" stroke="#B58B4C" stroke-width="1.5"/>
          <!-- Pink Rose Petals -->
          <path d="M8,46 C-4,26 24,14 34,34 C40,46 20,56 8,46 Z" fill="#D94C6A"/>
          <path d="M102,48 C114,28 140,34 130,54 C122,66 96,60 102,48 Z" fill="#E86B85"/>
          <path d="M38,62 C32,48 54,42 62,56 C66,66 44,72 38,62 Z" fill="#F28FA4"/>
        </g>
      `;
    case 'amla':
      return `
        <!-- 3D Glossy Green Indian Gooseberries (Amla) & Leaves -->
        <g transform="translate(55, 440)">
          <ellipse cx="68" cy="68" rx="68" ry="15" fill="#1E2418" opacity="0.16"/>
          <path d="M5,42 Q32,18 65,35 Q35,55 5,42 Z" fill="#3B6E22"/>
          <circle cx="46" cy="48" r="24" fill="#6BA32E"/>
          <path d="M46,24 Q36,48 46,72 M46,24 Q56,48 46,72" stroke="#4E7D1E" stroke-width="1.5" fill="none"/>
          <circle cx="38" cy="38" r="6" fill="#FFFFFF" opacity="0.45"/>
          <circle cx="88" cy="54" r="22" fill="#7CB53B"/>
          <path d="M88,32 Q78,54 88,76 M88,32 Q98,54 88,76" stroke="#538520" stroke-width="1.5" fill="none"/>
          <circle cx="81" cy="45" r="5" fill="#FFFFFF" opacity="0.45"/>
        </g>
      `;
    case 'reetha':
      return `
        <!-- Dried Brown Reetha Soapnuts & Gentle Saponin Foam -->
        <g transform="translate(56, 442)">
          <ellipse cx="66" cy="64" rx="65" ry="15" fill="#1E2418" opacity="0.16"/>
          <ellipse cx="44" cy="48" rx="24" ry="20" fill="#6E4720" stroke="#4A2E12" stroke-width="1.5"/>
          <path d="M28,44 Q44,36 58,46 M30,54 Q45,48 56,55" stroke="#8C6034" stroke-width="1.5" fill="none"/>
          <ellipse cx="84" cy="54" rx="22" ry="18" fill="#82562B" stroke="#543517" stroke-width="1.5"/>
          <circle cx="112" cy="42" r="9" fill="#FFFFFF" opacity="0.75" stroke="#D8C8B4"/>
          <circle cx="124" cy="52" r="6" fill="#FFFFFF" opacity="0.75" stroke="#D8C8B4"/>
          <circle cx="106" cy="56" r="5" fill="#FFFFFF" opacity="0.75" stroke="#D8C8B4"/>
        </g>
      `;
    case 'shikakai':
      return `
        <!-- Whole Dried Dark-Brown Acacia Concinna (Shikakai) Pods -->
        <g transform="translate(52, 442)">
          <ellipse cx="70" cy="64" rx="68" ry="15" fill="#1E2418" opacity="0.16"/>
          <path d="M14,56 C28,24 82,22 108,44 C92,62 42,68 14,56 Z" fill="#4D2C16" stroke="#2E180A" stroke-width="1.5"/>
          <circle cx="38" cy="45" r="5" fill="#6E4224"/>
          <circle cx="58" cy="41" r="5" fill="#6E4224"/>
          <circle cx="78" cy="42" r="5" fill="#6E4224"/>
          <path d="M32,64 C52,40 98,38 122,58 C104,72 56,74 32,64 Z" fill="#633A1E" stroke="#3B200E" stroke-width="1.5"/>
        </g>
      `;
    case 'indigo':
      return `
        <!-- Fresh Indigofera Tinctoria Pinnate Leaves -->
        <g transform="translate(50, 438)">
          <ellipse cx="70" cy="66" rx="68" ry="15" fill="#1E2418" opacity="0.16"/>
          <path d="M16,60 Q60,36 112,26" stroke="#254D32" stroke-width="3" fill="none" stroke-linecap="round"/>
          <ellipse cx="38" cy="40" rx="14" ry="8" transform="rotate(-25 38 40)" fill="#2B6359"/>
          <ellipse cx="66" cy="32" rx="14" ry="8" transform="rotate(-20 66 32)" fill="#357568"/>
          <ellipse cx="94" cy="26" rx="13" ry="7" transform="rotate(-15 94 26)" fill="#2B6359"/>
          <ellipse cx="52" cy="56" rx="14" ry="8" transform="rotate(15 52 56)" fill="#214E46"/>
          <ellipse cx="82" cy="48" rx="14" ry="8" transform="rotate(12 82 48)" fill="#2B6359"/>
        </g>
      `;
    case 'methi':
      return `
        <!-- Golden Fenugreek (Methi) Seeds & Wooden Scoop -->
        <g transform="translate(52, 442)">
          <ellipse cx="70" cy="64" rx="68" ry="15" fill="#1E2418" opacity="0.16"/>
          <path d="M10,52 L52,38 C68,32 92,38 96,52 C92,66 66,68 48,60 Z" fill="#9E6B30" stroke="#6E471B" stroke-width="1.5"/>
          <ellipse cx="70" cy="48" rx="22" ry="11" fill="#E0A838"/>
          <circle cx="62" cy="46" r="3" fill="#B87E14"/>
          <circle cx="72" cy="50" r="3" fill="#C98E1D"/>
          <circle cx="78" cy="45" r="3" fill="#B87E14"/>
          <circle cx="68" cy="43" r="2.8" fill="#F5CA69"/>
          <circle cx="98" cy="60" r="3" fill="#D49826"/>
          <circle cx="106" cy="57" r="2.8" fill="#E0A838"/>
        </g>
      `;
    case 'herbal-henna':
      return `
        <!-- 7-Herb Garnish: Fresh Henna Leaves, Amla & Red Hibiscus -->
        <g transform="translate(46, 436)">
          <ellipse cx="74" cy="68" rx="72" ry="15" fill="#1E2418" opacity="0.16"/>
          <path d="M12,56 C22,26 62,22 72,48 C56,64 26,66 12,56 Z" fill="#3E6B24"/>
          <path d="M16,54 Q42,42 66,46" stroke="#78A856" stroke-width="1.8" fill="none"/>
          <circle cx="68" cy="54" r="18" fill="#6EA62E"/>
          <circle cx="62" cy="48" r="4.5" fill="#FFFFFF" opacity="0.45"/>
          <!-- Hibiscus Flower Accent -->
          <circle cx="100" cy="48" r="14" fill="#C9304A"/>
          <circle cx="112" cy="54" r="12" fill="#E04862"/>
          <circle cx="104" cy="52" r="4" fill="#F5C742"/>
        </g>
      `;
    default:
      return `
        <!-- Fresh Green Lawsonia Inermis Henna Leaves -->
        <g transform="translate(48, 438)">
          <ellipse cx="72" cy="66" rx="70" ry="15" fill="#1E2418" opacity="0.16"/>
          <path d="M14,58 C24,24 68,20 82,48 C64,66 28,68 14,58 Z" fill="#466B22"/>
          <path d="M18,56 Q48,40 76,46" stroke="#8AB35B" stroke-width="2" fill="none"/>
          <path d="M46,62 C62,34 102,32 114,56 C96,70 62,72 46,62 Z" fill="#58822D"/>
          <path d="M52,60 Q80,48 108,54" stroke="#9CC46E" stroke-width="1.8" fill="none"/>
        </g>
      `;
  }
}

function renderSakshiPouchLogo(cx: number, cy: number, scale = 1): string {
  return `
    <g transform="translate(${cx}, ${cy}) scale(${scale})">
      <text x="0" y="0" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-weight="900" font-size="46" stroke="#D8A128" stroke-width="10" stroke-linejoin="round" fill="none">Sakshi</text>
      <text x="0" y="0" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-weight="900" font-size="46" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round" fill="none">Sakshi</text>
      <text x="0" y="0" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-weight="900" font-size="46" fill="#233026">Sakshi</text>
      <path d="M-36,-11 C-30,-17 -22,-16 -23,-8 C-24,-2 -32,-1 -36,-5 Z" fill="#95B82E"/>
      <text x="78" y="-22" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="12" fill="#1E2418">®</text>
    </g>
  `;
}

function sanitizeXmlSvg(svg: string): string {
  return svg
    .replace(/&AMP;/g, '&amp;')
    .replace(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g, '&amp;');
}

export function generateProductSvg(slug: string, type: 'pack' | 'result'): string {
  return sanitizeXmlSvg(generateProductSvgRaw(slug, type));
}

function generateProductSvgRaw(slug: string, type: 'pack' | 'result'): string {
  const theme = getThemeForSlug(slug);

  if (type === 'result') {
    if (theme.isSkinCare) {
      return `<svg viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="skinSpaStudio" cx="50%" cy="42%" r="70%">
            <stop offset="0%" stop-color="#FFFDF8"/>
            <stop offset="60%" stop-color="#F6EFE2"/>
            <stop offset="100%" stop-color="#E6D7C0"/>
          </radialGradient>
          <linearGradient id="brassRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#F2D078"/>
            <stop offset="50%" stop-color="#B88628"/>
            <stop offset="100%" stop-color="#785212"/>
          </linearGradient>
          <filter id="cardShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#1E2418" flood-opacity="0.16"/>
          </filter>
        </defs>

        <rect width="800" height="800" fill="url(#skinSpaStudio)"/>

        <!-- Soft Sunlit Botanical Shadow Halo -->
        <circle cx="400" cy="360" r="270" fill="${theme.pouchMid}" opacity="0.08"/>
        <circle cx="400" cy="360" r="220" fill="none" stroke="#D8A128" stroke-width="1.5" stroke-dasharray="8 8" opacity="0.45"/>

        <!-- Top Studio Quality Pill -->
        <g filter="url(#cardShadow)">
          <rect x="210" y="42" width="380" height="42" rx="21" fill="#FFFFFF" stroke="#D8A128" stroke-width="2"/>
          <text x="400" y="68" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14" fill="#9C641C" letter-spacing="1.4">100% PURE MULTANI MITTI • 100g PACK</text>
        </g>

        <!-- Wooden Spa Applicator Brush Behind Bowl -->
        <g transform="translate(455, 130) rotate(32)" filter="url(#cardShadow)">
          <rect x="0" y="0" width="32" height="190" rx="16" fill="#B88244" stroke="#7A5122" stroke-width="2"/>
          <rect x="-4" y="175" width="40" height="24" rx="4" fill="#D8A128"/>
          <path d="M-8,199 L40,199 L46,248 C28,258 4,258 -14,248 Z" fill="#F5E1B9" stroke="#C9A263" stroke-width="1.5"/>
        </g>

        <!-- 3D Hammered Brass Katori Bowl with Whipped Clay Face Pack -->
        <g filter="url(#cardShadow)">
          <ellipse cx="400" cy="500" rx="210" ry="42" fill="#1E2418" opacity="0.18"/>
          <path d="M190,330 C198,525 602,525 610,330 Z" fill="url(#brassRim)" stroke="#6E470B" stroke-width="3"/>
          <ellipse cx="400" cy="330" rx="210" ry="68" fill="#8C5818" stroke="#F2D078" stroke-width="4"/>
          <ellipse cx="400" cy="330" rx="192" ry="56" fill="${theme.powderOuter}"/>
          <ellipse cx="400" cy="326" rx="168" ry="46" fill="${theme.powderInner}"/>
          <!-- Creamy Whipped Clay Swirl -->
          <path d="M275,326 C330,290 465,290 525,326 C475,356 340,356 295,330 C340,310 445,312 480,328" fill="none" stroke="${theme.powderHighlight}" stroke-width="14" stroke-linecap="round"/>
        </g>

        <!-- Fresh Rose Petals Around Base -->
        <path d="M165,470 C145,442 185,422 205,448 C215,468 182,484 165,470 Z" fill="#D94C6A"/>
        <path d="M590,475 C610,445 648,455 632,482 C618,500 582,492 590,475 Z" fill="#E86B85"/>
        <path d="M225,505 C215,485 245,475 258,494 C264,508 235,518 225,505 Z" fill="#F28FA4"/>

        <!-- 3 Benefit Callout Cards -->
        <g filter="url(#cardShadow)">
          <rect x="65" y="575" width="210" height="74" rx="16" fill="#FFFFFF" stroke="#E5DEC9" stroke-width="2"/>
          <text x="170" y="606" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14" fill="#9C641C">OIL &amp; ACNE DETOX</text>
          <text x="170" y="628" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="600" font-size="12" fill="#57534E">Unclogs Pores Instantly</text>

          <rect x="295" y="575" width="210" height="74" rx="16" fill="#FFFFFF" stroke="#E5DEC9" stroke-width="2"/>
          <text x="400" y="606" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14" fill="#4E6E28">SUN-TAN REMOVAL</text>
          <text x="400" y="628" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="600" font-size="12" fill="#57534E">Even Complexion in 15m</text>

          <rect x="525" y="575" width="210" height="74" rx="16" fill="#FFFFFF" stroke="#E5DEC9" stroke-width="2"/>
          <text x="630" y="606" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14" fill="#9C641C">TRIPLE-SIFTED</text>
          <text x="630" y="628" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="600" font-size="12" fill="#57534E">Zero Grit • 100% Pure</text>
        </g>

        <!-- Bottom Ribbon -->
        <rect x="90" y="685" width="620" height="56" rx="28" fill="#9C641C"/>
        <text x="400" y="720" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="17" fill="#FFFFFF" letter-spacing="1.5">SAKSHI® SKIN CARE • 15-MIN RADIANT GLOW</text>
      </svg>`;
    }

    return `<svg viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="hairStudioBg" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stop-color="#FFFDF9"/>
          <stop offset="65%" stop-color="#F4F0E4"/>
          <stop offset="100%" stop-color="#E2DDD0"/>
        </radialGradient>
        <linearGradient id="silkyHairFlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${theme.pouchMid}"/>
          <stop offset="45%" stop-color="#3B2316"/>
          <stop offset="80%" stop-color="#1E130D"/>
          <stop offset="100%" stop-color="#120B07"/>
        </linearGradient>
        <linearGradient id="goldBrass" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#F5D77F"/>
          <stop offset="50%" stop-color="#C4912C"/>
          <stop offset="100%" stop-color="#7D5710"/>
        </linearGradient>
        <filter id="resShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="12" stdDeviation="14" flood-color="#1E2418" flood-opacity="0.16"/>
        </filter>
      </defs>

      <rect width="800" height="800" fill="url(#hairStudioBg)"/>
      <circle cx="400" cy="340" r="265" fill="${theme.pouchMid}" opacity="0.08"/>

      <!-- Top Header Pill -->
      <g filter="url(#resShadow)">
        <rect x="170" y="38" width="460" height="42" rx="21" fill="#FFFFFF" stroke="#D8A128" stroke-width="2"/>
        <text x="400" y="64" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14" fill="${theme.pouchMid}" letter-spacing="1.2">${theme.productLabel} • ${theme.weightBadge}</text>
      </g>

      <!-- Glossy Cascading Hair Silhouette & Multi-Strand Shine -->
      <g filter="url(#resShadow)">
        <path d="M210,130 C125,245 140,445 195,565 C265,530 315,555 400,565 C485,555 535,530 605,565 C660,445 675,245 590,130 C525,65 275,65 210,130 Z" fill="url(#silkyHairFlow)"/>
        <!-- Specular Shine Waves -->
        <path d="M245,175 Q315,285 235,485" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" opacity="0.24"/>
        <path d="M555,175 Q485,285 565,485" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" opacity="0.22"/>
        <path d="M400,115 Q428,310 392,515" fill="none" stroke="#D8A128" stroke-width="8" stroke-linecap="round" opacity="0.38"/>
        <path d="M320,140 Q360,310 310,490" fill="none" stroke="${theme.pouchLight}" stroke-width="6" stroke-linecap="round" opacity="0.35"/>
      </g>

      <!-- Foreground Hammered Brass Bowl with Fresh Herbal Paste -->
      <g transform="translate(270, 415)" filter="url(#resShadow)">
        <ellipse cx="130" cy="145" rx="125" ry="24" fill="#1E2418" opacity="0.22"/>
        <path d="M18,62 C24,152 236,152 242,62 Z" fill="url(#goldBrass)" stroke="#6E470B" stroke-width="2.5"/>
        <ellipse cx="130" cy="62" rx="112" ry="34" fill="${theme.powderOuter}" stroke="#F5D77F" stroke-width="3"/>
        <ellipse cx="130" cy="60" rx="96" ry="26" fill="${theme.powderInner}"/>
        <path d="M68,60 Q130,42 192,60 Q130,78 92,62" fill="none" stroke="${theme.powderHighlight}" stroke-width="8" stroke-linecap="round"/>
      </g>

      <!-- 2 Floating Benefit Pills -->
      <g filter="url(#resShadow)">
        <rect x="65" y="590" width="320" height="62" rx="16" fill="#FFFFFF" stroke="#E5DEC9" stroke-width="2"/>
        <text x="225" y="618" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14" fill="${theme.pouchMid}">100% CHEMICAL-FREE</text>
        <text x="225" y="638" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="600" font-size="12" fill="#57534E">Zero Ammonia • Zero PPD • Pure Herbs</text>

        <rect x="415" y="590" width="320" height="62" rx="16" fill="#FFFFFF" stroke="#E5DEC9" stroke-width="2"/>
        <text x="575" y="618" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14" fill="#4E6E28">TRIPLE-SIFTED MICROFINE</text>
        <text x="575" y="638" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="600" font-size="12" fill="#57534E">Smooth Lump-Free Paste &amp; Silky Shine</text>
      </g>

      <!-- Bottom Banner -->
      <rect x="85" y="685" width="630" height="56" rx="28" fill="${theme.pouchMid}"/>
      <text x="400" y="720" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="16.5" fill="#FFFFFF" letter-spacing="1.4">${theme.bottomTagline.toUpperCase()}</text>
    </svg>`;
  }

  // STUDIO PACK SHOT (1000x1000 1:1 Square ViewBox 800x800)
  return `<svg viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Warm Travertine Studio Backdrop -->
      <radialGradient id="studioBackdrop" cx="50%" cy="42%" r="68%">
        <stop offset="0%" stop-color="#FFFDF8"/>
        <stop offset="65%" stop-color="#F6F2E6"/>
        <stop offset="100%" stop-color="#E6E0CE"/>
      </radialGradient>

      <!-- Travertine Podium Surface -->
      <linearGradient id="podiumTop" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#EDE7D5"/>
        <stop offset="50%" stop-color="#FAF7F0"/>
        <stop offset="100%" stop-color="#E2DAC5"/>
      </linearGradient>

      <!-- 3D Cylindrical Pouch Shading -->
      <linearGradient id="pouch3D" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${theme.pouchDark}"/>
        <stop offset="18%" stop-color="${theme.pouchLight}"/>
        <stop offset="48%" stop-color="${theme.pouchMid}"/>
        <stop offset="84%" stop-color="${theme.pouchDark}"/>
        <stop offset="100%" stop-color="#121A0D"/>
      </linearGradient>

      <!-- Gold Foil Metallic Gradient -->
      <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#DFB249"/>
        <stop offset="35%" stop-color="#FFF0B8"/>
        <stop offset="70%" stop-color="#C79228"/>
        <stop offset="100%" stop-color="#8F6310"/>
      </linearGradient>

      <!-- Cream Label Card Gradient -->
      <linearGradient id="creamLabel" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFDF9"/>
        <stop offset="100%" stop-color="#F4EFE0"/>
      </linearGradient>

      <!-- Studio Drop Shadow -->
      <filter id="pouchShadow" x="-20%" y="-12%" width="140%" height="135%">
        <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#1E2418" flood-opacity="0.22"/>
      </filter>
    </defs>

    <!-- Background -->
    <rect width="800" height="800" fill="url(#studioBackdrop)"/>

    <!-- Subtle Golden Botanical Aura Behind Pouch -->
    <circle cx="400" cy="360" r="285" fill="${theme.pouchMid}" opacity="0.05"/>
    <circle cx="400" cy="360" r="240" fill="none" stroke="url(#goldFoil)" stroke-width="1.5" opacity="0.35"/>

    <!-- Studio Travertine Stone Podium -->
    <ellipse cx="400" cy="685" rx="330" ry="48" fill="#CFC6B0"/>
    <ellipse cx="400" cy="672" rx="330" ry="44" fill="url(#podiumTop)" stroke="#DED6C1" stroke-width="2"/>
    <ellipse cx="380" cy="668" rx="220" ry="26" fill="#1E2418" opacity="0.16"/>

    <!-- MAIN STAND-UP ZIPPER POUCH (400g or 100g) -->
    <g transform="${theme.isDualPack ? 'translate(-48, 0)' : 'translate(0, 0)'}" filter="url(#pouchShadow)">
      <!-- Stand-up Pouch Gusseted Body -->
      <path d="M215,92 C215,74 228,64 248,64 L552,64 C572,64 585,74 585,92 L606,635 C606,658 588,672 562,672 L238,672 C212,672 194,658 194,635 Z" fill="url(#pouch3D)"/>

      <!-- Top Heat-Seal Crimp & Tear Notches -->
      <rect x="214" y="64" width="372" height="24" rx="6" fill="${theme.pouchDark}" opacity="0.6"/>
      <circle cx="214" cy="96" r="5" fill="#FFFDF8"/>
      <circle cx="586" cy="96" r="5" fill="#FFFDF8"/>

      <!-- Gold Foil Zip-Lock Seal Strip -->
      <rect x="212" y="108" width="376" height="10" rx="5" fill="url(#goldFoil)"/>
      <line x1="220" y1="113" x2="580" y2="113" stroke="#7A520B" stroke-width="1" opacity="0.6"/>

      <!-- Left Specular Studio Highlight on Pouch Curve -->
      <path d="M235,125 L220,645" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" opacity="0.14"/>

      <!-- Front Gold-Framed Botanical Label -->
      <rect x="232" y="142" width="336" height="476" rx="22" fill="url(#creamLabel)" stroke="url(#goldFoil)" stroke-width="5"/>
      <rect x="240" y="150" width="320" height="460" rx="17" fill="none" stroke="#D8A128" stroke-width="1" stroke-dasharray="4 4"/>

      <!-- Top Heritage Ribbon -->
      <rect x="268" y="166" width="264" height="28" rx="14" fill="#4E6E28"/>
      <text x="400" y="185" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="11.5" fill="#FFFFFF" letter-spacing="1.4">NO.1 BRAND IN NEPAL • SINCE 2006</text>

      <!-- Authentic Sakshi® Wordmark -->
      ${renderSakshiPouchLogo(400, 256, 1.22)}

      <!-- Product Title Banner -->
      <rect x="252" y="284" width="296" height="42" rx="10" fill="${theme.labelAccent}"/>
      <text x="400" y="310" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="15.5" fill="#FFFFFF" letter-spacing="1.1">${theme.productLabel}</text>

      <!-- Subtitle -->
      <text x="400" y="344" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="10.5" fill="${theme.labelAccent}" letter-spacing="0.9">${theme.subLabel}</text>

      <!-- Gold Foil Pack Weight Pill -->
      <rect x="284" y="358" width="232" height="32" rx="16" fill="url(#goldFoil)"/>
      <text x="400" y="379" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="13" fill="#1E2418" letter-spacing="0.9">${theme.weightBadge}</text>

      <!-- Central Botanical Medallion -->
      <circle cx="400" cy="442" r="44" fill="${theme.pouchMid}" opacity="0.12" stroke="url(#goldFoil)" stroke-width="2"/>
      <path d="M372,452 C384,414 426,412 428,448 C426,472 388,474 372,452 Z" fill="${theme.pouchMid}"/>
      <path d="M378,450 Q400,438 420,428" stroke="#FFFDF9" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <circle cx="412" cy="462" r="10" fill="#D8A128"/>

      <!-- Quality Claims -->
      <text x="400" y="516" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="12.5" fill="#1E2418" letter-spacing="0.8">100% ORGANIC • TRIPLE-SIFTED • NO CHEMICAL</text>
      <text x="400" y="540" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="11.5" fill="${theme.labelAccent}">${theme.herbCallout}</text>
      <text x="400" y="566" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-style="italic" font-weight="600" font-size="13" fill="#2F3A32">${theme.bottomTagline}</text>

      <!-- Bottom Net Weight Stamp -->
      <text x="400" y="596" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="11" fill="#57534E" letter-spacing="1.2">EXPORT QUALITY • HEAT-STERILIZED</text>
    </g>

    ${
      theme.isDualPack
        ? `
      <!-- COMPACT 50g COMPANION POUCH ON THE RIGHT (For 400g & 50g Mehendi Products) -->
      <g transform="translate(465, 295) scale(0.56)" filter="url(#pouchShadow)">
        <path d="M100,90 C100,72 114,62 134,62 L416,62 C436,62 450,72 450,90 L468,610 C468,632 450,646 426,646 L124,646 C100,646 82,632 82,610 Z" fill="url(#pouch3D)" stroke="url(#goldFoil)" stroke-width="3"/>
        <rect x="98" y="104" width="354" height="10" rx="5" fill="url(#goldFoil)"/>
        <rect x="118" y="136" width="314" height="456" rx="20" fill="url(#creamLabel)" stroke="url(#goldFoil)" stroke-width="5"/>
        <rect x="148" y="160" width="254" height="32" rx="16" fill="#4E6E28"/>
        <text x="275" y="182" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="15" fill="#FFFFFF" letter-spacing="1.2">50g POCKET / TRIAL PACK</text>
        ${renderSakshiPouchLogo(275, 255, 1.15)}
        <rect x="138" y="286" width="274" height="44" rx="10" fill="${theme.labelAccent}"/>
        <text x="275" y="314" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="17" fill="#FFFFFF">${theme.productLabel}</text>
        <rect x="165" y="352" width="220" height="44" rx="22" fill="url(#goldFoil)"/>
        <text x="275" y="381" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="900" font-size="20" fill="#1E2418">NET WT. 50g</text>
        <text x="275" y="445" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="16" fill="#1E2418">100% ORGANIC</text>
        <text x="275" y="478" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="15" fill="${theme.labelAccent}">Single-Use &amp; Travel Friendly</text>
      </g>
    `
        : ''
    }

    <!-- Left Botanical Ingredient Garnish -->
    <g transform="translate(20, 145) scale(1.18)">
      ${renderBotanicalGarnish(theme.botanicalType)}
    </g>

    <!-- Right Foreground Hammered Brass Katori Bowl Overflowing with Fine Powder -->
    <g transform="${theme.isDualPack ? 'translate(295, 555)' : 'translate(475, 535)'}" filter="url(#pouchShadow)">
      <ellipse cx="115" cy="128" rx="112" ry="22" fill="#1E2418" opacity="0.24"/>
      <!-- Mound of Triple-Sifted Powder Rising Above Rim -->
      <path d="M24,62 C52,8 178,8 206,62 Z" fill="${theme.powderInner}"/>
      <path d="M48,54 C78,18 152,18 182,54 Z" fill="${theme.powderHighlight}" opacity="0.75"/>
      <!-- Hammered Brass Bowl Body -->
      <path d="M16,62 C22,138 208,138 214,62 Z" fill="url(#goldFoil)" stroke="#7A520B" stroke-width="2.5"/>
      <ellipse cx="115" cy="62" rx="99" ry="22" fill="${theme.powderOuter}" stroke="url(#goldFoil)" stroke-width="3"/>
      <ellipse cx="115" cy="60" rx="86" ry="16" fill="${theme.powderInner}"/>
    </g>
  </svg>`;
}

export function generateHeroSlideSvg(slideNumber: number): string {
  if (slideNumber === 4) {
    return `<svg viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="maroonHero" cx="62%" cy="50%" r="75%">
          <stop offset="0%" stop-color="#7C2636"/>
          <stop offset="60%" stop-color="#4F121E"/>
          <stop offset="100%" stop-color="#28060D"/>
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#maroonHero)"/>
      <circle cx="1160" cy="450" r="380" fill="none" stroke="#D8A128" stroke-width="1.5" stroke-dasharray="10 8" opacity="0.32"/>
      <circle cx="1160" cy="450" r="290" fill="none" stroke="#D8A128" stroke-width="2" opacity="0.24"/>
      <circle cx="1160" cy="450" r="200" fill="#D8A128" opacity="0.09"/>
      <path d="M880,900 C980,680 1240,660 1480,900 Z" fill="#D8A128" opacity="0.08"/>
    </svg>`;
  }

  const bgStart = slideNumber === 1 ? '#FAF7EF' : slideNumber === 2 ? '#EBF2E4' : '#E5F0D8';
  const bgEnd = slideNumber === 1 ? '#E8E1CE' : slideNumber === 2 ? '#D0E0C0' : '#C5DBA3';

  return `<svg viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="heroBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgStart}"/>
        <stop offset="100%" stop-color="${bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="1600" height="900" fill="url(#heroBg)"/>
    <path d="M880,0 C1060,260 860,620 1060,900 L1600,900 L1600,0 Z" fill="#4E6E28" opacity="0.08"/>
    <circle cx="1180" cy="450" r="340" fill="#FFFFFF" opacity="0.5"/>
    <circle cx="1180" cy="450" r="280" fill="none" stroke="#D8A128" stroke-width="1.5" stroke-dasharray="8 8" opacity="0.4"/>
    <path d="M940,710 C985,630 1085,640 1065,725 C1045,785 965,765 940,710 Z" fill="#4E6E28" opacity="0.28"/>
    <path d="M1410,195 C1455,130 1530,145 1510,215 C1490,270 1425,250 1410,195 Z" fill="#4E6E28" opacity="0.28"/>
  </svg>`;
}

export function generateCategorySvg(category: 'hair' | 'skin' | 'hand'): string {
  if (category === 'hair') {
    return `<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="catHairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#4E6E28"/>
          <stop offset="50%" stop-color="#3B2314"/>
          <stop offset="100%" stop-color="#170E09"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="#F7F4EB"/>
      <circle cx="575" cy="310" r="245" fill="#4E6E28" opacity="0.11"/>
      <circle cx="575" cy="310" r="195" fill="none" stroke="#D8A128" stroke-width="1.5" stroke-dasharray="6 6" opacity="0.5"/>
      <path d="M440,70 C355,195 375,425 430,565 C515,530 615,530 695,565 C750,425 760,195 675,70 C615,15 500,15 440,70 Z" fill="url(#catHairGrad)"/>
      <path d="M480,125 Q545,280 470,485" fill="none" stroke="#D8A128" stroke-width="10" stroke-linecap="round" opacity="0.38"/>
      <path d="M640,125 Q585,280 650,485" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity="0.26"/>
    </svg>`;
  }

  return `<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
    <rect width="800" height="600" fill="#F7F4EB"/>
    <circle cx="565" cy="310" r="235" fill="#9C641C" opacity="0.1"/>
    <ellipse cx="565" cy="430" rx="150" ry="34" fill="#1E2418" opacity="0.14"/>
    <path d="M420,315 C428,450 702,450 710,315 Z" fill="#9C641C" stroke="#D8A128" stroke-width="4"/>
    <ellipse cx="565" cy="315" rx="145" ry="46" fill="#C98A32"/>
    <ellipse cx="565" cy="313" rx="124" ry="34" fill="#F2D29B"/>
    <path d="M490,313 Q565,285 640,313" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="0.8"/>
    <rect x="560" y="155" width="24" height="150" rx="12" transform="rotate(26 565 245)" fill="#C69453" stroke="#8C5E28" stroke-width="2"/>
    <path d="M425,415 C410,395 440,380 455,400 C462,415 438,425 425,415 Z" fill="#D94C6A"/>
    <path d="M685,420 C700,398 728,405 715,425 C705,438 678,432 685,420 Z" fill="#E86B85"/>
  </svg>`;
}

export function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function getFallbackProductDataUri(slug: string, type: 'pack' | 'result'): string {
  return svgToDataUri(generateProductSvg(slug, type));
}
