import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  ShoppingCart,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ALL_PRODUCTS,
  HEALTH_CATEGORIES,
  Product,
} from '../data/products';
import { CategoryIcon } from './CategoryIcons';
import { buildWhatsAppOrderUrl } from './StoreModals';

const CATEGORY_DETAILS: Record<
  string,
  {
    tagline: string;
    description: string;
    highlights: string[];
  }
> = {
  'Piles & Gut Care': {
    tagline: 'Gentle Unani Relief for Digestion, Acidity & Piles Care',
    description:
      'Classical Unani formulations crafted with figs, neem, triphala, and soothing herbs to calm gut inflammation, ease bowel comfort, and restore digestive balance naturally.',
    highlights: ['Non-habit forming botanicals', 'Soothes piles & digestive heat', '100% steroid-free Unani care'],
  },
  'Joint & Pain Relief': {
    tagline: 'Deep-Penetrating Relief for Joints, Knees & Muscular Stiffness',
    description:
      'Traditional warming herbs and mineral-rich botanical blends designed to nourish cartilage, ease joint stiffness, and support active mobility every day.',
    highlights: ['Supports knee & back comfort', 'Reduces morning stiffness', 'Time-tested Hikmat extracts'],
  },
  "Men's Vitality": {
    tagline: 'Pure Himalayan Shilajit, Ashwagandha & Saffron Tonics',
    description:
      'Potent Unani rejuvenators formulated to boost physical stamina, mental clarity, energy reserves, and natural strength without synthetic stimulants.',
    highlights: ['Purified Shilajit & pure roots', 'Sustained daily energy', 'Prepared in hygienic small batches'],
  },
  'Immunity & Stamina': {
    tagline: 'Daily Defense & Respiratory Strength for the Whole Family',
    description:
      'Nutrient-dense herbal syrups, tulsi capsules, and classical tonics that fortify seasonal immunity, support blood vitality, and keep fatigue away.',
    highlights: ['Rich in natural antioxidants', 'Seasonal respiratory support', 'Safe for daily family routine'],
  },
  'Pure Raw Herbs': {
    tagline: 'Sun-Dried, Stone-Ground Single Herbs & Botanical Powders',
    description:
      'Single-origin Amla, Moringa, Turmeric, and Neem harvested at peak potency and finely milled without fillers, dyes, or artificial preservatives.',
    highlights: ['Zero fillers or additives', 'Freshly milled botanical powders', 'Authentic Unani purity'],
  },
  'Herbal Oils': {
    tagline: 'Cold-Pressed Botanical & Argan Oils for Hair, Scalp & Massage',
    description:
      'Nourishing cold-pressed oils infused with juniper berry, argan, and restorative Unani herbs to strengthen hair roots and relax tired muscles.',
    highlights: ['100% mineral-oil free', 'Cold-pressed herbal infusion', 'Dual scalp & massage care'],
  },
};

export function CategoryPage({
  categoryName,
  onBackHome,
  onSelectCategory,
  onOpenProduct,
  onAddToCart,
  onBookRemedy,
}: {
  categoryName: string;
  onBackHome: () => void;
  onSelectCategory: (name: string) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBookRemedy: () => void;
}) {
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const categoryMeta = HEALTH_CATEGORIES.find((c) => c.name === categoryName);
  const details = CATEGORY_DETAILS[categoryName] ?? {
    tagline: '100% Pure Unani Herbal Care Formulations',
    description: 'Explore authentic Unani herbal remedies crafted by Karar Matab.',
    highlights: ['100% pure herbs', 'Cash on Delivery nationwide', 'Free delivery over Rs. 2,000'],
  };

  const categoryProducts = useMemo(() => {
    const list = ALL_PRODUCTS.filter((p) => p.category === categoryName);
    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [categoryName, sortBy]);

  return (
    <main className="flex-1 bg-[#f7f9f7]">
      {/* Breadcrumb & Back Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[980px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <button
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 font-bold text-[#074d1b] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>
            <span className="text-gray-300">/</span>
            <span>Health Categories</span>
            <span className="text-gray-300">/</span>
            <span className="font-bold text-gray-900">{categoryName}</span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
            <label htmlFor="category-sort" className="text-gray-600 font-medium">
              Sort:
            </label>
            <select
              id="category-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
              className="border border-gray-300 rounded-md px-2.5 py-1 text-xs font-semibold text-gray-800 bg-white focus:outline-none focus:border-[#074d1b]"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Hero Header */}
      <section className="bg-gradient-to-r from-[#043c22] via-[#074d1b] to-[#043c22] text-white py-7">
        <div className="max-w-[980px] mx-auto px-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-[78px] h-[78px] rounded-full bg-[#dde7df] flex items-center justify-center shrink-0 overflow-hidden shadow-md ring-2 ring-[#facc15]/60">
              {categoryMeta?.iconType === 'herbs-img' ? (
                <img
                  src={categoryMeta.image}
                  alt={categoryName}
                  className="w-full h-full object-cover scale-115"
                />
              ) : (
                <CategoryIcon type={categoryMeta?.iconType ?? 'gut'} />
              )}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#facc15]">
                Karar Matab · Unani Category
              </p>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white mt-0.5">
                {categoryName}
              </h1>
              <p className="text-xs sm:text-sm text-green-100 mt-1">{details.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {details.highlights.map((h) => (
              <span
                key={h}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/10 border border-white/15 px-3 py-1.5 rounded-lg text-white"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#facc15] shrink-0" />
                <span>{h}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Category Switcher Strip */}
      <section className="bg-[#fef4d0] border-b border-amber-200/70 py-3">
        <div className="max-w-[980px] mx-auto px-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#054223] mr-1">Switch Category:</span>
          {HEALTH_CATEGORIES.map((cat) => {
            const active = cat.name === categoryName;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.name)}
                className={`text-xs font-bold px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#074d1b] text-white'
                    : 'bg-white text-gray-800 border border-amber-200 hover:border-[#074d1b]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Dedicated Category Products Grid */}
      <section className="py-7">
        <div className="max-w-[980px] mx-auto px-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-700 max-w-2xl leading-relaxed">{details.description}</p>
            <span className="text-xs font-bold text-[#054223] whitespace-nowrap ml-4 tabular-nums">
              {categoryProducts.length} Remedies Found
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categoryProducts.map((product) => (
              <div
                key={`catpage-${product.id}`}
                className="relative bg-white rounded-xl border border-gray-200 hover:border-[#074d1b] p-3.5 pt-7 flex flex-col justify-between shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                {product.badge && (
                  <span className="absolute top-2.5 left-2.5 bg-[#e61610] text-white text-[9px] font-bold px-2.5 py-0.5 rounded-full leading-none">
                    {product.badge}
                  </span>
                )}

                <button
                  onClick={() => onOpenProduct(product)}
                  className="text-center cursor-pointer group"
                >
                  <div className="h-32 flex items-center justify-center bg-[#fafafa] rounded-lg p-2 mb-3 border border-gray-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="max-h-24 object-contain group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <h2 className="text-sm font-bold text-gray-900 leading-snug">{product.name}</h2>
                  {product.subtitle && (
                    <p className="text-xs text-gray-500 mt-0.5">{product.subtitle}</p>
                  )}
                  <p className="text-[11.5px] text-gray-600 mt-1.5 line-clamp-2 leading-relaxed">
                    {product.description}
                  </p>
                </button>

                <div className="mt-3 pt-2.5 border-t border-gray-100">
                  <div className="flex items-baseline justify-center gap-2 mb-2.5 tabular-nums">
                    {product.originalPrice && (
                      <span className="text-xs text-gray-400 line-through">
                        Rs. {product.originalPrice.toLocaleString()}
                      </span>
                    )}
                    <span className="text-base font-extrabold text-[#054223]">
                      PKR {product.price.toLocaleString()}
                    </span>
                  </div>

                  <button
                    onClick={() => onAddToCart(product)}
                    className="w-full bg-[#074d1b] hover:bg-[#053b14] text-white text-xs font-bold py-2 rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hakeem Consultation Banner for this Category */}
      <section className="pb-8">
        <div className="max-w-[980px] mx-auto px-4">
          <div className="bg-[#c7e8bd] border border-[#a8d69c] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#074d1b] text-[#facc15] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-[#054223]">
                  Need guidance for {categoryName}?
                </h3>
                <p className="text-xs text-gray-800 mt-0.5">
                  Consult a senior Karar Matab Hakeem free of charge for dosage &amp; personalized Unani recommendations.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                onClick={onBookRemedy}
                className="bg-[#074d1b] hover:bg-[#053b14] text-white text-xs font-bold px-4 py-2.5 rounded-md cursor-pointer"
              >
                Book Free Hakeem Consult
              </button>
              <a
                href={buildWhatsAppOrderUrl(
                  `Assalam-o-Alaikum Karar Matab! I need advice regarding ${categoryName}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#1db344] hover:bg-[#189b39] text-white text-xs font-bold px-4 py-2.5 rounded-md inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Ask on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
