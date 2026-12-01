export type ProductCategory =
  | 'All'
  | 'Laptops'
  | 'Phones'
  | 'Keyboards'
  | 'Mice'
  | 'Audio'
  | 'Displays'
  | 'Accessories';

export type FinishId = 'obsidian' | 'silver' | 'teal';

export interface ProductFinish {
  id: FinishId;
  label: string;
  swatchHex: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export type IllustrationKey =
  | 'laptop-pro'
  | 'phone-flagship'
  | 'keyboard-75'
  | 'dac-amp'
  | 'mouse-magnesium'
  | 'headset-planar'
  | 'monitor-oled'
  | 'dock-tb5'
  | 'deskmat-alu'
  | 'keyboard-65'
  | 'mic-studio';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  price: number;
  shortDesc: string;
  description: string;
  tag?: string;
  inStock: boolean;
  illustrationKey: IllustrationKey;
  customImageUrl?: string;
  finishes: ProductFinish[];
  specs: ProductSpec[];
}

export interface CartItem {
  product: Product;
  finish: ProductFinish;
  quantity: number;
}

export interface OrderReceipt {
  orderNumber: string;
  customerName: string;
  email: string;
  shippingAddress: string;
  paymentMethod: 'card' | 'cod';
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  placedAt: string;
}

export type AccentPresetId = 'teal' | 'cobalt' | 'crimson' | 'obsidian';

export interface StoreConfig {
  brandName: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubtitle: string;
  accentPreset: AccentPresetId;
  themeMode: 'light' | 'dark';
  flagshipProductId: string;
  showGuaranteeStrip: boolean;
  supportEmail: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  label: string;
  date: string;
  pinned: boolean;
  active: boolean;
}
