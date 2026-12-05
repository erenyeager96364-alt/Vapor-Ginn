import { Announcement, Product, ProductFinish } from '../types/store';

export const FINISHES: Record<'obsidian' | 'silver' | 'teal', ProductFinish> = {
  obsidian: { id: 'obsidian', label: 'Obsidian Matte', swatchHex: '#181A20' },
  silver: { id: 'silver', label: 'Anodized Silver', swatchHex: '#CBD5E1' },
  teal: { id: 'teal', label: 'Vapor Teal', swatchHex: '#14B8A6' },
};

export const PRODUCTS: Product[] = [
  {
    id: 'vg-k90',
    name: 'VG-K90',
    category: 'Phones',
    price: 899,
    shortDesc:
      'Small body. No limits. 6.3" 240Hz AMOLED, Snapdragon 8 Elite Gen 5, built-in fan, and 7,000mAh battery.',
    description:
      'Compact flagship gaming phone engineered with zero thermal compromise. Features a 6.3-inch AMOLED display (1080p at up to 240Hz / 1440p at up to 144Hz), Snapdragon 8 Elite Gen 5 with a built-in cooling fan and vapor chamber, 7,000mAh battery with 120W wired and 50W wireless charging, 12GB RAM and 512GB storage, 50MP + 50MP rear cameras with a 32MP front sensor, capacitive shoulder triggers, magnetic controller support, RGB lighting, stereo speakers, headphone jack, side charging port, and bypass charging.',
    tag: 'Cyber Edition',
    inStock: true,
    illustrationKey: 'phone-flagship',
    customImageUrl: '/assets/aistudio/K90_specs_fixed_v2_1e50f59f.png',
    finishes: [FINISHES.obsidian, FINISHES.teal, FINISHES.silver],
    specs: [
      { label: 'Display', value: '6.3" AMOLED (240Hz 1080p / 144Hz 1440p)' },
      { label: 'Processor & Cooling', value: 'Snapdragon 8 Elite Gen 5 · Built-in Fan + VC' },
      { label: 'Battery & Charging', value: '7,000mAh · 120W Wired / 50W Wireless' },
      { label: 'Memory & Storage', value: '12GB RAM / 512GB Storage' },
      { label: 'Cameras', value: '50MP + 50MP Main & UW · 32MP Front' },
      { label: 'Gaming I/O', value: 'Shoulder Triggers · Magnetic Controller · Jack' },
      { label: 'Audio & Power', value: 'Stereo Speakers · Side Port · Bypass · RGB' },
    ],
  },
  {
    id: 'vg-c90',
    name: 'VG-C90',
    category: 'Phones',
    price: 649,
    shortDesc:
      'Level up. 6.7" 144Hz AMOLED, Snapdragon 8 Elite, vapor chamber cooling, and 6,000mAh 80W charging.',
    description:
      'High-refresh performance smartphone built for sustained marathon sessions. Features a 6.7-inch 1080p AMOLED panel (60 / 90 / 120 / 144Hz), Snapdragon 8 Elite chipset paired with vapor chamber cooling, 6,000mAh battery with 80W wired fast charging, 8GB RAM and 256GB storage, 50MP main + 8MP ultrawide + 16MP front cameras, 3.5mm headphone jack, stereo speakers, side charging port, bypass charging, and customizable RGB lighting.',
    tag: '144Hz AMOLED',
    inStock: true,
    illustrationKey: 'phone-flagship',
    customImageUrl: '/assets/aistudio/VG-C90_poster_4d5b37ef.png',
    finishes: [FINISHES.obsidian, FINISHES.teal, FINISHES.silver],
    specs: [
      { label: 'Display', value: '6.7" AMOLED · 1080p up to 144Hz' },
      { label: 'Processor & Cooling', value: 'Snapdragon 8 Elite · Vapor Chamber' },
      { label: 'Battery & Charging', value: '6,000mAh · 80W Wired' },
      { label: 'Memory & Storage', value: '8GB RAM / 256GB Storage' },
      { label: 'Cameras', value: '50MP + 8MP Main & UW · 16MP Front' },
      { label: 'Features', value: 'Headphone Jack · Stereo · Side Port · Bypass · RGB' },
    ],
  },
  {
    id: 'vg-a90',
    name: 'VG-A90',
    category: 'Phones',
    price: 299,
    shortDesc:
      'Your first level. 6.7" 120Hz LCD, MediaTek Helio G99, graphite cooling, and 5,000mAh battery.',
    description:
      'Clean entry-level gaming smartphone designed around essential ergonomics. Features a 6.7-inch 1080p LCD display (60 / 90 / 120Hz), MediaTek Helio G99 processor with graphite cooling, 5,000mAh battery with 33W wired charging, 4GB RAM and 128GB storage, 50MP main + 2MP depth + 8MP front cameras, 3.5mm headphone jack, dual stereo speakers, and a side charging port for unobstructed horizontal play.',
    tag: 'First Level',
    inStock: true,
    illustrationKey: 'phone-flagship',
    customImageUrl: '/assets/aistudio/VG-A90_poster_93f10e3a.png',
    finishes: [FINISHES.obsidian, FINISHES.silver, FINISHES.teal],
    specs: [
      { label: 'Display', value: '6.7" LCD · 1080p up to 120Hz' },
      { label: 'Processor & Cooling', value: 'MediaTek Helio G99 · Graphite Cooling' },
      { label: 'Battery & Charging', value: '5,000mAh · 33W Wired' },
      { label: 'Memory & Storage', value: '4GB RAM / 128GB Storage' },
      { label: 'Cameras', value: '50MP + 2MP Main & Depth · 8MP Front' },
      { label: 'Features', value: 'Headphone Jack · Stereo Speakers · Side Port' },
    ],
  },
];

export const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-k90-series-launch',
    title: 'Introducing VG-K90 Cyber Edition, VG-C90 & VG-A90',
    message:
      'Our dedicated mobile performance lineup is now live with active fan cooling, bypass charging, and 120Hz–240Hz displays.',
    label: 'Lineup Launch',
    date: 'Dec 4, 2026',
    pinned: true,
    active: true,
  },
  {
    id: 'ann-holiday-dispatch',
    title: '24-Hour Express Dispatch Schedule',
    message:
      'All in-stock Vapor Ginn smartphones qualify for complimentary priority shipping with 2-year direct hardware coverage.',
    label: 'Shipping Update',
    date: 'Dec 1, 2026',
    pinned: false,
    active: true,
  },
];

