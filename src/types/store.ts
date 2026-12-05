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

export type SupportSenderRole = 'customer' | 'bot' | 'owner';

export type SupportThreadStatus = 'open' | 'waiting' | 'replied' | 'resolved';

export interface SupportMessage {
  id: string;
  threadId: string;
  senderRole: SupportSenderRole;
  senderName: string;
  text: string;
  createdAtIso: string;
}

export interface SupportThread {
  id: string;
  customerUid: string;
  customerName: string;
  customerEmail: string;
  status: SupportThreadStatus;
  lastMessagePreview: string;
  needsReply: boolean;
  emailAlertSent: boolean;
  updatedAtIso: string;
  messages: SupportMessage[];
}

export type PresentationSlideLayout =
  | 'title-cover'
  | 'split-showcase'
  | 'metrics-grid'
  | 'bullet-agenda'
  | 'image-full';

export type PresentationThemeId =
  | 'obsidian-teal'
  | 'arctic-light'
  | 'midnight-violet'
  | 'carbon-slate';

export interface PresentationMetric {
  label: string;
  value: string;
}

export interface PresentationSlide {
  id: string;
  layout: PresentationSlideLayout;
  eyebrow: string;
  title: string;
  body: string;
  bullets: string[];
  metrics: PresentationMetric[];
  imageUrl?: string;
  speakerNotes?: string;
}

export interface PresentationDeck {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  authorName: string;
  theme: PresentationThemeId;
  published: boolean;
  featured: boolean;
  sourceFileName?: string;
  publishedAt: string;
  updatedAtIso: string;
  slides: PresentationSlide[];
}

