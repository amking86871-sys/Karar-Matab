export interface Product {
  id: string;
  name: string;
  subtitle?: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating?: number;
  badge?: 'OFFER' | 'BEST SELLER' | 'FLASH DEAL';
  image: string;
  description: string;
  benefits: string[];
  section: 'bundle' | 'super' | 'bestselling-top' | 'buy-again' | 'flash-grid';
}

export interface BasketDeal {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  image: string;
  defaultItems: string[];
  description: string;
}

export interface UpcomingProduct {
  id: string;
  name: string;
  image: string;
  releaseNote: string;
}

export const HERO_SLIDES = [
  {
    id: 'slide-1',
    titleTop: 'Pure Hikmat,',
    titleHighlight: 'Proven Relief',
    badgeTop: 'FLAT',
    badgeMain: '25%',
    badgeBottom: 'OFF',
    primaryCta: 'Shop Herbal Deals',
    secondaryCta: 'Book Your Remedy Today!',
    image: '/images/hero-herbs.png',
  },
  {
    id: 'slide-2',
    titleTop: '100% Pure Unani,',
    titleHighlight: 'Daily Vitality',
    badgeTop: 'SAVE',
    badgeMain: '30%',
    badgeBottom: 'NOW',
    primaryCta: 'Shop Herbal Deals',
    secondaryCta: 'Book Your Remedy Today!',
    image: '/src/assets/images/hero_slide_unani_oils_1795867640787.jpg',
  },
  {
    id: 'slide-3',
    titleTop: 'Traditional Herbs,',
    titleHighlight: 'Modern Care',
    badgeTop: 'FREE',
    badgeMain: 'COD',
    badgeBottom: '2000+',
    primaryCta: 'Shop Herbal Deals',
    secondaryCta: 'Book Your Remedy Today!',
    image: '/src/assets/images/hero_slide_immunity_jars_1795867639411.jpg',
  },
];

export const HEALTH_CATEGORIES = [
  { id: 'pain-gut', name: 'Piles & Gut Care', iconType: 'gut' as const },
  { id: 'joint-pain', name: 'Joint & Pain Relief', iconType: 'joint' as const },
  { id: 'mens-vitality', name: "Men's Vitality", iconType: 'vitality' as const },
  { id: 'immunity', name: 'Immunity & Stamina', iconType: 'immunity' as const },
  {
    id: 'pure-herbs',
    name: 'Pure Raw Herbs',
    iconType: 'herbs-img' as const,
    image: '/src/assets/images/cat_pure_raw_herbs_1795874986147.jpg',
  },
  { id: 'herbal-oils', name: 'Herbal Oils', iconType: 'oil' as const },
];

export const BUNDLE_DEALS: Product[] = [
  {
    id: 'bundle-1',
    name: 'Complete Unani Trio Pack',
    category: 'Immunity & Stamina',
    price: 1999,
    originalPrice: 3000,
    rating: 4.8,
    image: '/images/bundle-1.png',
    section: 'bundle',
    description: 'Traditional 3-jar herbal formulation pack prepared with slow-infused botanicals for daily wellness and digestive balance.',
    benefits: ['100% pure Unani herbs', 'Supports daily stamina & gut comfort', 'No artificial preservatives'],
  },
  {
    id: 'bundle-2',
    name: 'Family Wellness & Syrup Bundle',
    category: 'Piles & Gut Care',
    price: 1999,
    originalPrice: 3150,
    rating: 4.7,
    image: '/images/bundle-2.png',
    section: 'bundle',
    description: 'Comprehensive Unani family pack combining herbal syrups and natural capsules for immunity and throat comfort.',
    benefits: ['Includes herbal syrup & 3 jars', 'Ideal for seasonal immunity', 'Authentic Karar Matab recipe'],
  },
  {
    id: 'bundle-3',
    name: 'Joint & Immunity Herbal Combo',
    category: 'Joint & Pain Relief',
    price: 1999,
    originalPrice: 3100,
    rating: 4.8,
    image: '/images/bundle-3.png',
    section: 'bundle',
    description: 'Targeted Unani blend pairing warming herbal balm, strengthening capsules, and raw botanical extracts.',
    benefits: ['Relieves stiffness & joint fatigue', 'Boosts natural recovery', 'Lab-tested purity'],
  },
];

export const SUPER_DEALS: Product[] = [
  {
    id: 'super-1',
    name: 'Sharbat-e-Faulad Herbal Tonic',
    category: 'Immunity & Stamina',
    price: 499,
    originalPrice: 799,
    badge: 'OFFER',
    image: '/images/super-1.png',
    section: 'super',
    description: 'Iron-rich traditional Unani herbal syrup formulated to restore energy, vitality, and healthy appetite.',
    benefits: ['Supports blood strength & energy', 'Gentle on digestion', 'Traditional slow-brewed syrup'],
  },
  {
    id: 'super-2',
    name: 'Haldi & Herbal Mortar Churna',
    category: 'Pure Raw Herbs',
    price: 599,
    originalPrice: 990,
    badge: 'OFFER',
    image: '/images/super-2.png',
    section: 'super',
    description: 'Stone-ground turmeric and healing roots blend crafted to calm inflammation and fortify natural immunity.',
    benefits: ['High-curcumin pure herbs', 'Stone-ground freshness', 'Zero fillers or dyes'],
  },
  {
    id: 'super-3',
    name: 'Khamira & Saffron Gold Jar',
    category: "Men's Vitality",
    price: 1250,
    originalPrice: 1750,
    badge: 'OFFER',
    image: '/images/super-3.png',
    section: 'super',
    description: 'Rich Unani golden herbal preserve crafted with pure honey, saffron, and rejuvenating tonics.',
    benefits: ['Restores vigor & mental clarity', 'Heart and nerve tonic', 'Pure raw herbal base'],
  },
];

export const CUSTOM_BASKETS: BasketDeal[] = [
  {
    id: 'basket-1',
    name: 'Capsule & Pills Care Basket (3 Pieces)',
    price: 2997,
    originalPrice: 4280,
    image: '/images/basket-1.png',
    defaultItems: ['Herbal Capsules', 'Tulsi Capsules', 'Capsule Anjeerbal'],
    description: 'Pick any 3 daily herbal capsule jars or tablets and save 30% instantly.',
  },
  {
    id: 'basket-2',
    name: 'Complete Family Immunity Basket (3 Pieces)',
    price: 3997,
    originalPrice: 5710,
    image: '/images/basket-2.png',
    defaultItems: ['Amla Powder', 'Pure Shilajit', 'Majoon e Ajeeb'],
    description: 'Build a 3-piece household Unani care kit tailored for seasonal protection and vitality.',
  },
  {
    id: 'basket-3',
    name: "Men's Vitality & Stamina Basket (3 Pieces)",
    price: 3497,
    originalPrice: 4995,
    image: '/images/basket-3.png',
    defaultItems: ['Pure Shilajit', 'Ashwagandha', 'Majoon e Ajeeb'],
    description: 'Choose 3 energizing Unani tonics and roots to support strength, endurance, and focus.',
  },
];

export const BEST_SELLING_TOP: Product[] = [
  {
    id: 'best-1',
    name: 'Pure Shilajit',
    category: "Men's Vitality",
    price: 1499,
    badge: 'BEST SELLER',
    image: '/images/best-1.png',
    section: 'bestselling-top',
    description: 'Purified Himalayan Shilajit resin packed with fulvic minerals for lasting energy and stamina.',
    benefits: ['100% purified resin', 'Rich in 84+ trace minerals', 'Boosts stamina & vitality'],
  },
  {
    id: 'best-2',
    name: 'Herbal Capsules',
    category: 'Immunity & Stamina',
    price: 1499,
    badge: 'BEST SELLER',
    image: '/images/best-2.png',
    section: 'bestselling-top',
    description: 'Convenient daily herbal capsules supporting digestive balance and everyday natural immunity.',
    benefits: ['Vegetarian capsule shells', 'Gentle daily formula', 'Standardized pure extracts'],
  },
  {
    id: 'best-3',
    name: 'Amla Powder',
    category: 'Pure Raw Herbs',
    price: 1999,
    badge: 'BEST SELLER',
    image: '/images/best-3.png',
    section: 'bestselling-top',
    description: 'Sun-dried wild Indian gooseberry powder rich in natural Vitamin C for hair, skin, and gut health.',
    benefits: ['Supports hair & digestion', 'Natural antioxidant boost', 'Finely milled & sifted'],
  },
  {
    id: 'best-4',
    name: 'Neem Powder',
    category: 'Piles & Gut Care',
    price: 1499,
    badge: 'BEST SELLER',
    image: '/images/best-4.png',
    section: 'bestselling-top',
    description: 'Pure shade-dried Neem leaf powder for natural blood purification, skin clarity, and gut wellness.',
    benefits: ['Supports clear skin', 'Traditional blood purifier', '100% pure neem leaves'],
  },
];

export const BUY_AGAIN_PRODUCTS: Product[] = [
  {
    id: 'buy-1',
    name: 'Moringa Powder',
    category: 'Pure Raw Herbs',
    price: 999,
    badge: 'FLASH DEAL',
    image: '/images/buy-1.png',
    section: 'buy-again',
    description: 'Nutrient-dense organic Moringa oleifera leaf powder packed with plant protein and greens.',
    benefits: ['Daily natural multivitamin', 'Sustained clean energy', 'Fresh vibrant green harvest'],
  },
  {
    id: 'buy-2',
    name: 'Tulsi Capsules',
    category: 'Immunity & Stamina',
    price: 1499,
    badge: 'FLASH DEAL',
    image: '/images/buy-2.png',
    section: 'buy-again',
    description: 'Sacred Basil (Tulsi) extract capsules to soothe respiratory wellness and calm daily stress.',
    benefits: ['Supports clear breathing', 'Adaptogenic stress relief', 'Pure whole-leaf extract'],
  },
  {
    id: 'buy-3',
    name: 'Ashwagandha',
    category: "Men's Vitality",
    price: 1499,
    badge: 'FLASH DEAL',
    image: '/images/buy-3.png',
    section: 'buy-again',
    description: 'Authentic root-only Ashwagandha powder for restorative sleep, calmness, and muscle strength.',
    benefits: ['Pure root formulation', 'Promotes restful sleep', 'Supports strength & focus'],
  },
  {
    id: 'buy-4',
    name: 'Triphala Churna',
    category: 'Piles & Gut Care',
    price: 1499,
    badge: 'FLASH DEAL',
    image: '/images/buy-4.png',
    section: 'buy-again',
    description: 'Classic three-fruit Unani & Ayurvedic blend of Amla, Haritaki, and Bibhitaki for gentle detox.',
    benefits: ['Overnight gut comfort', 'Non-habit forming', 'Balances digestion naturally'],
  },
];

export const FLASH_OFFER_PRODUCTS: Product[] = [
  {
    id: 'flash-1',
    name: 'Corn Resistance Care',
    subtitle: '(3 Pieces)',
    category: 'Joint & Pain Relief',
    price: 1499,
    originalPrice: 1999,
    badge: 'OFFER',
    image: '/images/flash-1.png',
    section: 'flash-grid',
    description: 'Targeted Unani 3-piece foot & skin resistance formulation that softens hardened calluses naturally.',
    benefits: ['3-piece complete care kit', 'Soothing botanical extracts', 'Visible comfort in days'],
  },
  {
    id: 'flash-2',
    name: 'Majoon e Ajeeb',
    subtitle: '(Strong Care)',
    category: 'Piles & Gut Care',
    price: 1499,
    originalPrice: 1999,
    badge: 'OFFER',
    image: '/images/flash-2.png',
    section: 'flash-grid',
    description: 'Renowned classical Unani herbal paste for rapid digestive comfort, seasonal relief, and strength.',
    benefits: ['Authentic classical Majoon', 'Fast-acting gut & chest relief', 'Prepared in small batches'],
  },
  {
    id: 'flash-3',
    name: 'Juniper Hair Relief',
    subtitle: '(3 Pieces)',
    category: 'Herbal Oils',
    price: 1499,
    originalPrice: 1999,
    badge: 'OFFER',
    image: '/images/flash-3.png',
    section: 'flash-grid',
    description: 'Nourishing 3-piece juniper berry and herbal oil kit formulated to strengthen roots and calm scalp dryness.',
    benefits: ['Reduces hair fall & dryness', 'Cold-pressed herbal oils', '3-piece regimen pack'],
  },
  {
    id: 'flash-4',
    name: 'Argan & Karishar Oil',
    subtitle: '(3 Pieces)',
    category: 'Herbal Oils',
    price: 1499,
    originalPrice: 1999,
    badge: 'OFFER',
    image: '/images/flash-4.png',
    section: 'flash-grid',
    description: 'Dual-action pure botanical oil blend combining Argan nourishment with warming Unani pain-relief herbs.',
    benefits: ['Deep joint & muscle massage', 'Also nourishes skin & hair', 'Zero mineral oil'],
  },
  {
    id: 'flash-5',
    name: 'Capsule Anjeerbal',
    subtitle: '(3 Pieces)',
    category: 'Piles & Gut Care',
    price: 1499,
    originalPrice: 1999,
    badge: 'OFFER',
    image: '/images/flash-5.png',
    section: 'flash-grid',
    description: 'Fig and honey-infused herbal capsule pack supporting digestion, vitality, and natural fiber balance.',
    benefits: ['Infused with pure fig extract', 'Gentle digestive relief', '3-pack value bundle'],
  },
  {
    id: 'flash-6',
    name: 'Jow Shah Jamun',
    subtitle: '(3 Pieces)',
    category: 'Immunity & Stamina',
    price: 1499,
    originalPrice: 1999,
    badge: 'OFFER',
    image: '/images/flash-6.png',
    section: 'flash-grid',
    description: 'Barley and Jamun seed traditional Unani blend formulated to support balanced metabolism and wellness.',
    benefits: ['Pure Jamun seed & barley', 'Supports metabolic balance', '3-piece course pack'],
  },
];

export const UPCOMING_FORMULATIONS: UpcomingProduct[] = [
  {
    id: 'upcoming-1',
    name: 'Silver Care & Memory Herbal',
    image: '/images/upcoming-1.png',
    releaseNote: 'Traditional brain & memory tonic launching next month.',
  },
  {
    id: 'upcoming-2',
    name: 'Health Sugar Control Care',
    image: '/images/upcoming-2.png',
    releaseNote: 'Bitter gourd, Jamun & Gurmar botanical complex coming soon.',
  },
  {
    id: 'upcoming-3',
    name: 'Pure Ghee Fiber Herb',
    image: '/images/upcoming-3.png',
    releaseNote: 'Desi ghee & psyllium restorative herbal blend in final batch testing.',
  },
];

export const ALL_PRODUCTS: Product[] = [
  ...BUNDLE_DEALS,
  ...SUPER_DEALS,
  ...BEST_SELLING_TOP,
  ...BUY_AGAIN_PRODUCTS,
  ...FLASH_OFFER_PRODUCTS,
];

export const BASKET_PICK_OPTIONS = [
  { id: 'opt-1', name: 'Pure Shilajit', price: 1499, image: '/images/best-1.png' },
  { id: 'opt-2', name: 'Herbal Capsules', price: 1499, image: '/images/best-2.png' },
  { id: 'opt-3', name: 'Amla Powder', price: 1999, image: '/images/best-3.png' },
  { id: 'opt-4', name: 'Neem Powder', price: 1499, image: '/images/best-4.png' },
  { id: 'opt-5', name: 'Moringa Powder', price: 999, image: '/images/buy-1.png' },
  { id: 'opt-6', name: 'Tulsi Capsules', price: 1499, image: '/images/buy-2.png' },
  { id: 'opt-7', name: 'Ashwagandha', price: 1499, image: '/images/buy-3.png' },
  { id: 'opt-8', name: 'Triphala Churna', price: 1499, image: '/images/buy-4.png' },
  { id: 'opt-9', name: 'Majoon e Ajeeb', price: 1499, image: '/images/flash-2.png' },
  { id: 'opt-10', name: 'Capsule Anjeerbal', price: 1499, image: '/images/flash-5.png' },
];
