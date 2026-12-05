export type MediaType = 'image' | 'video';

export interface MediaRef {
  id: string;
  type: MediaType;
  name: string;
  mimeType: string;
  size: number;
  /** Optional inline/data URL for built-in sample assets; uploaded files use IndexedDB */
  fallbackUrl?: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  gender: 'Women' | 'Men' | 'Unisex';
  originalPrice: number;
  sellingPrice: number;
  discountPercent: number;
  sizes: string[];
  colors: ProductColor[];
  images: MediaRef[];
  videos: MediaRef[];
  isNewArrival: boolean;
  isTrending: boolean;
  isBestseller: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  fabric?: string;
  care?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  size: string;
  color: ProductColor;
  quantity: number;
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  whatsappNumber: string;
  email: string;
  phone: string;
  address: string;
  offerBannerText: string;
  offerCode: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
}

export type SortOption = 'latest' | 'price-asc' | 'price-desc' | 'discount';

export interface ProductFilterState {
  search: string;
  category: string;
  gender: string;
  minPrice: number;
  maxPrice: number;
  size: string;
  color: string;
  badge: '' | 'new' | 'trending' | 'bestseller';
  sort: SortOption;
}

export interface SerializedMediaRecord {
  id: string;
  type: MediaType;
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
  createdAt: string;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  products: Product[];
  settings: StoreSettings;
  media: SerializedMediaRecord[];
}
