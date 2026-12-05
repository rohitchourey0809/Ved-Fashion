import type { Product, StoreSettings } from '../types';

export const DEFAULT_SETTINGS: StoreSettings = {
  brandName: 'VED FASHION',
  tagline: 'Men’s Jeans, Shirts & T-Shirts Boutique',
  whatsappNumber: '917987516278',
  email: 'vedfashion@gmail.com',
  phone: '+91 79875 16278',
  address: '13th Line, Corner Shop, Itarsi',
  offerBannerText: 'EVERYDAY MEN’S STYLE — UP TO 30% OFF ON JEANS, SHIRTS & T-SHIRTS',
  offerCode: 'VEDMEN26',
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
  youtubeUrl: 'https://youtube.com',
};

function createApparelSvg(title: string, subtitle: string, colorHex: string, kind: 'jeans' | 'tshirt' | 'shirt'): string {
  const shapes: Record<typeof kind, string> = {
    jeans: `
      <path d="M138 95 L262 95 L278 405 L218 405 L200 220 L182 405 L122 405 Z" fill="${colorHex}" stroke="#22D3EE" stroke-width="2.2"/>
      <line x1="142" y1="125" x2="258" y2="125" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="4 4"/>
      <path d="M150 135 Q165 162 140 165 M250 135 Q235 162 260 165" fill="none" stroke="#94A3B8" stroke-width="1.5"/>
    `,
    tshirt: `
      <path d="M145 105 L178 105 Q200 128 222 105 L255 105 L305 160 L272 200 L248 180 L248 390 L152 390 L152 180 L128 200 L95 160 Z" fill="${colorHex}" stroke="#22D3EE" stroke-width="2.2"/>
    `,
    shirt: `
      <path d="M152 105 L248 105 L295 165 L266 205 L246 185 L246 390 L154 390 L154 185 L134 205 L105 165 Z" fill="${colorHex}" stroke="#22D3EE" stroke-width="2.2"/>
      <line x1="200" y1="125" x2="200" y2="390" stroke="#94A3B8" stroke-width="1.6"/>
    `,
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0F172A"/>
        <stop offset="100%" stop-color="#1E293B"/>
      </linearGradient>
    </defs>
    <rect width="400" height="500" fill="url(#bg)"/>
    <text x="200" y="54" text-anchor="middle" fill="#22D3EE" font-family="Georgia, serif" font-size="11" letter-spacing="4">VED FASHION • MEN</text>
    ${shapes[kind]}
    <text x="200" y="446" text-anchor="middle" fill="#F1F5F9" font-family="Georgia, serif" font-size="16" font-weight="bold">${title.replace(/&/g, '&amp;')}</text>
    <text x="200" y="468" text-anchor="middle" fill="#22D3EE" font-family="sans-serif" font-size="10" letter-spacing="3">${subtitle.replace(/&/g, '&amp;')}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function getSampleProducts(): Product[] {
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();

  return [
    {
      id: 'ved-shop-1',
      name: 'Slim-Fit Ivory Cotton Linen Shirt',
      description:
        'Crisp breathable cotton-linen casual & smart shirt with rolled-sleeve styling. Perfect for daily wear, college, office, and weekend outings.',
      category: 'Shirts',
      gender: 'Men',
      originalPrice: 1499,
      sellingPrice: 1049,
      discountPercent: 30,
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: [
        { name: 'Ivory White', hex: '#FAF8F5' },
        { name: 'Sky Blue', hex: '#7DD3FC' },
        { name: 'Jet Black', hex: '#141416' },
      ],
      images: [
        {
          id: 'shop-img-1',
          type: 'image',
          name: 'men-linen-shirt.jpg',
          mimeType: 'image/jpeg',
          size: 120000,
          fallbackUrl: '/products/men-linen-shirt.jpg',
        },
      ],
      videos: [],
      isNewArrival: true,
      isTrending: true,
      isBestseller: true,
      isFeatured: true,
      isPublished: true,
      fabric: '100% Cotton Linen Blend',
      care: 'Machine Wash Cold',
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      id: 'ved-shop-2',
      name: 'Classic Stretch Indigo Denim Jeans',
      description:
        'Comfortable 4-way stretch slim-tapered blue denim jeans with durable stitching and classic 5-pocket styling for everyday comfort.',
      category: 'Jeans',
      gender: 'Men',
      originalPrice: 1999,
      sellingPrice: 1399,
      discountPercent: 30,
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: [
        { name: 'Indigo Blue', hex: '#1E3A5F' },
        { name: 'Charcoal Black', hex: '#18181B' },
      ],
      images: [
        {
          id: 'shop-img-2',
          type: 'image',
          name: 'indigo-jeans.svg',
          mimeType: 'image/svg+xml',
          size: 2048,
          fallbackUrl: createApparelSvg('Indigo Stretch Jeans', 'SLIM TAPERED FIT', '#1E3A5F', 'jeans'),
        },
      ],
      videos: [],
      isNewArrival: true,
      isTrending: true,
      isBestseller: true,
      isFeatured: true,
      isPublished: true,
      fabric: '98% Cotton, 2% Elastane Stretch Denim',
      care: 'Machine Wash Inside Out',
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    {
      id: 'ved-shop-3',
      name: 'Heavyweight Crew Neck Cotton T-Shirt',
      description:
        'Soft 220 GSM combed cotton crew neck t-shirt with clean modern fit. Ideal for layering under shirts or wearing solo.',
      category: 'T-Shirts',
      gender: 'Men',
      originalPrice: 899,
      sellingPrice: 599,
      discountPercent: 33,
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: [
        { name: 'Jet Black', hex: '#141416' },
        { name: 'Teal Cyan', hex: '#0E7490' },
        { name: 'Ivory White', hex: '#FAF8F5' },
      ],
      images: [
        {
          id: 'shop-img-3',
          type: 'image',
          name: 'crew-tshirt.svg',
          mimeType: 'image/svg+xml',
          size: 2048,
          fallbackUrl: createApparelSvg('Crew Neck T-Shirt', '220 GSM PURE COTTON', '#0E7490', 'tshirt'),
        },
      ],
      videos: [],
      isNewArrival: true,
      isTrending: true,
      isBestseller: true,
      isFeatured: true,
      isPublished: true,
      fabric: '100% Super Combed Cotton',
      care: 'Gentle Machine Wash',
      createdAt: daysAgo(3),
      updatedAt: daysAgo(3),
    },
    {
      id: 'ved-shop-4',
      name: 'Washed Charcoal Cargo Denim Jeans',
      description:
        'Trendy charcoal washed denim jeans with utility side pockets and relaxed tapered ankle fit.',
      category: 'Jeans',
      gender: 'Men',
      originalPrice: 2199,
      sellingPrice: 1599,
      discountPercent: 27,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Charcoal Wash', hex: '#27272A' },
        { name: 'Stone Grey', hex: '#52525B' },
      ],
      images: [
        {
          id: 'shop-img-4',
          type: 'image',
          name: 'charcoal-jeans.svg',
          mimeType: 'image/svg+xml',
          size: 2048,
          fallbackUrl: createApparelSvg('Charcoal Cargo Jeans', 'RELAXED STREET FIT', '#27272A', 'jeans'),
        },
      ],
      videos: [],
      isNewArrival: true,
      isTrending: false,
      isBestseller: false,
      isFeatured: true,
      isPublished: true,
      fabric: '100% Cotton Washed Denim',
      care: 'Cold Wash Separately',
      createdAt: daysAgo(4),
      updatedAt: daysAgo(4),
    },
    {
      id: 'ved-shop-5',
      name: 'Tailored Black Casual Mandarin Shirt',
      description:
        'Sleek dark black tailored shirt suitable for evening parties, casual Fridays, and smart-casual dinners.',
      category: 'Shirts',
      gender: 'Men',
      originalPrice: 1699,
      sellingPrice: 1199,
      discountPercent: 29,
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: [
        { name: 'Obsidian Black', hex: '#141416' },
      ],
      images: [
        {
          id: 'shop-img-5',
          type: 'image',
          name: 'men-indowestern.jpg',
          mimeType: 'image/jpeg',
          size: 120000,
          fallbackUrl: '/products/men-indowestern.jpg',
        },
      ],
      videos: [],
      isNewArrival: false,
      isTrending: true,
      isBestseller: true,
      isFeatured: false,
      isPublished: true,
      fabric: 'Soft Cotton-Viscose Blend',
      care: 'Gentle Wash & Steam Iron',
      createdAt: daysAgo(5),
      updatedAt: daysAgo(5),
    },
    {
      id: 'ved-shop-6',
      name: 'Everyday Pique Polo T-Shirt',
      description:
        'Breathable honeycomb-pique polo t-shirt with ribbed collar and cuffs for a crisp casual-smart look.',
      category: 'T-Shirts',
      gender: 'Men',
      originalPrice: 1099,
      sellingPrice: 749,
      discountPercent: 32,
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: [
        { name: 'Midnight Navy', hex: '#162A45' },
        { name: 'Jet Black', hex: '#141416' },
      ],
      images: [
        {
          id: 'shop-img-6',
          type: 'image',
          name: 'polo-tshirt.svg',
          mimeType: 'image/svg+xml',
          size: 2048,
          fallbackUrl: createApparelSvg('Pique Polo T-Shirt', 'SMART CASUAL WEAR', '#162A45', 'tshirt'),
        },
      ],
      videos: [],
      isNewArrival: false,
      isTrending: true,
      isBestseller: true,
      isFeatured: false,
      isPublished: true,
      fabric: '100% Cotton Pique Knit',
      care: 'Machine Wash Cold',
      createdAt: daysAgo(6),
      updatedAt: daysAgo(6),
    },
  ];
}
