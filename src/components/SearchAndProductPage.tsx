import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { ALL_PRODUCTS, Product } from '../data/products';
import { OnlineOrderContext, buildWhatsAppOrderUrl, launchWhatsAppLink } from './StoreModals';
import {
  AmbientBotanicalBackdrop,
  AnimatedImageReveal,
  EASE_PREMIUM,
  MaskedTextReveal,
  ScrollRevealSection,
  StaggerGrid,
  StaggerItem,
} from './MotionPrimitives';

export function rankSearchProducts(query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const scored = ALL_PRODUCTS.map((product) => {
    const name = product.name.toLowerCase();
    const category = product.category.toLowerCase();
    const subtitle = (product.subtitle || '').toLowerCase();
    const desc = product.description.toLowerCase();
    const badge = (product.badge || '').toLowerCase();

    let score = 0;
    if (name === q) score = 100;
    else if (name.startsWith(q)) score = 80;
    else if (name.includes(q)) score = 60;
    else if (subtitle.includes(q)) score = 40;
    else if (category.includes(q)) score = 30;
    else if (badge.includes(q)) score = 20;
    else if (desc.includes(q)) score = 10;

    return { product, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.map((entry) => entry.product);
}

/* -------------------------------------------------------------------------- */
/*                            DEDICATED PRODUCT PAGE                          */
/* -------------------------------------------------------------------------- */
export function ProductDetailPage({
  product,
  savedProductIds,
  onBackHome,
  onOpenCategory,
  onOpenProduct,
  onAddToCart,
  onToggleSave,
  onOpenOnlineSend,
}: {
  product: Product;
  savedProductIds: string[];
  onBackHome: () => void;
  onOpenCategory: (categoryName: string) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty: number) => void;
  onToggleSave: (product: Product) => void;
  onOpenOnlineSend?: (ctx: OnlineOrderContext) => void;
}) {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [product.id]);

  const isSaved = savedProductIds.includes(product.id);
  const savingsPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const relatedProducts = ALL_PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  ).slice(0, 4);

  const fallbackRelated =
    relatedProducts.length >= 4
      ? relatedProducts
      : [
          ...relatedProducts,
          ...ALL_PRODUCTS.filter(
            (p) => p.id !== product.id && !relatedProducts.some((r) => r.id === p.id)
          ).slice(0, 4 - relatedProducts.length),
        ];

  const whatsappUrl = buildWhatsAppOrderUrl(
    `Assalam-o-Alaikum Karar Matab! I would like to order:\n- ${product.name} x${qty} (Rs. ${(
      product.price * qty
    ).toLocaleString()})\nPlease confirm Cash on Delivery.`
  );

  return (
    <main className="flex-1 bg-white">
      {/* Breadcrumb Strip */}
      <div className="bg-[#f4fbf1] border-b border-[#d6ebd0] py-3">
        <div className="max-w-[980px] mx-auto px-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-gray-600">
            <button
              type="button"
              onClick={onBackHome}
              className="hover:text-[#054223] font-medium cursor-pointer"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onOpenCategory(product.category)}
              className="hover:text-[#054223] font-medium cursor-pointer"
            >
              {product.category}
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-bold text-[#054223] truncate max-w-[240px] sm:max-w-none">
              {product.name}
            </span>
          </div>

          <motion.button
            whileHover={{ x: -2 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 font-bold text-[#074d1b] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Store
          </motion.button>
        </div>
      </div>

      {/* Main 2-Column Product Detail Module */}
      <section className="max-w-[980px] mx-auto px-4 py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 items-start">
          {/* Left: Product Image Frame */}
          <motion.div
            key={`gallery-${product.id}`}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.48, ease: EASE_PREMIUM }}
            className="space-y-3"
          >
            <div className="relative rounded-2xl bg-[#fafafa] border border-gray-200 p-8 flex items-center justify-center min-h-[320px] sm:min-h-[380px] overflow-hidden group">
              {product.badge && (
                <span className="absolute top-4 left-4 bg-[#e61610] text-white text-[11px] font-bold px-3 py-1 rounded-md tracking-wide z-10">
                  {product.badge}
                </span>
              )}
              <motion.img
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.08, ease: EASE_PREMIUM }}
                src={product.image}
                alt={product.name}
                className="max-h-[280px] sm:max-h-[320px] w-auto object-contain transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#faf6ec] border border-[#ece2c8] px-3.5 py-2.5 flex items-center gap-2 text-[#054223] font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#074d1b] shrink-0" />
                <span>100% Pure Unani Herbs</span>
              </div>
              <div className="rounded-xl bg-[#f4fbf1] border border-[#d6ebd0] px-3.5 py-2.5 flex items-center gap-2 text-[#054223] font-semibold">
                <Truck className="w-4 h-4 text-[#074d1b] shrink-0" />
                <span>Free Delivery &gt; Rs. 2,000</span>
              </div>
            </div>
          </motion.div>

          {/* Right: Contiguous Purchase Module */}
          <motion.div
            key={`info-${product.id}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.08, ease: EASE_PREMIUM }}
            className="space-y-4"
          >
            <div>
              <button
                type="button"
                onClick={() => onOpenCategory(product.category)}
                className="text-xs font-bold uppercase tracking-wider text-[#074d1b] hover:underline cursor-pointer"
              >
                {product.category}
              </button>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight mt-1">
                <MaskedTextReveal delay={0.05}>{product.name}</MaskedTextReveal>
              </h1>
              {product.subtitle && (
                <p className="text-sm font-medium text-[#197254] mt-1">{product.subtitle}</p>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-600">
              <div className="flex items-center gap-0.5 text-[#f59e0b]">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <span className="font-semibold text-gray-800">{product.rating || 5}.0</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#074d1b] font-semibold">In Stock (Ready to Dispatch)</span>
            </div>

            <div className="flex items-baseline gap-3 py-1 border-y border-gray-100">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#054223] tabular-nums">
                Rs. {product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-gray-400 line-through tabular-nums">
                  Rs. {product.originalPrice.toLocaleString()}
                </span>
              )}
              {savingsPercent > 0 && (
                <span className="text-xs font-bold text-[#e61610]">Save {savingsPercent}%</span>
              )}
            </div>

            <p className="text-sm text-gray-700 leading-relaxed">{product.description}</p>

            <div className="space-y-2 pt-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Key Herbal Benefits
              </h2>
              <ul className="space-y-1.5">
                {product.benefits.map((b) => (
                  <li key={b} className="text-xs sm:text-sm text-gray-700 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#19b34a] shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center border border-gray-300 rounded-xl bg-white">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3 py-2.5 text-gray-700 hover:bg-gray-100 rounded-l-xl cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </motion.button>
                  <span className="px-4 text-sm font-bold tabular-nums">{qty}</span>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="px-3 py-2.5 text-gray-700 hover:bg-gray-100 rounded-r-xl cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </motion.button>
                </div>

                <motion.button
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => onAddToCart(product, qty)}
                  className="btn-sheen flex-1 py-3 px-5 rounded-xl bg-[#074d1b] hover:bg-[#053b14] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag — Rs. {(product.price * qty).toLocaleString()}</span>
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={() => onToggleSave(product)}
                  aria-label={isSaved ? 'Remove from saved' : 'Save for later'}
                  title={isSaved ? 'Saved' : 'Save for later'}
                  className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                    isSaved
                      ? 'border-[#dcb555] bg-[#faf6ec] text-[#054223]'
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current text-[#dcb555]' : ''}`} />
                </motion.button>
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => {
                  const defaultMsg = `Assalam-o-Alaikum Karar Matab! I would like to order:\n- ${product.name} x${qty} (Rs. ${(
                    product.price * qty
                  ).toLocaleString()})\nPlease confirm my order.`;
                  if (onOpenOnlineSend) {
                    onOpenOnlineSend({
                      title: `Order ${product.name}`,
                      defaultMessage: defaultMsg,
                      items: [
                        {
                          id: product.id,
                          name: product.name,
                          subtitle: product.subtitle,
                          price: product.price,
                          originalPrice: product.originalPrice,
                          image: product.image,
                          quantity: qty,
                        },
                      ],
                      total: product.price * qty,
                      clearCartOnPlace: false,
                    });
                  } else {
                    launchWhatsAppLink(whatsappUrl);
                  }
                }}
                className="btn-sheen w-full py-2.5 px-4 rounded-xl bg-[#1ec856] hover:bg-[#19b34a] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order Directly on WhatsApp</span>
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Related Remedies */}
        {fallbackRelated.length > 0 && (
          <ScrollRevealSection className="mt-12 pt-8 border-t border-gray-200">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#054223]">
                <MaskedTextReveal>Related Herbal Remedies</MaskedTextReveal>
              </h2>
              <button
                type="button"
                onClick={() => onOpenCategory(product.category)}
                className="text-xs font-bold text-[#074d1b] hover:underline cursor-pointer"
              >
                View All in {product.category} →
              </button>
            </div>

            <StaggerGrid className="grid grid-cols-2 md:grid-cols-4 gap-4" stagger={0.055}>
              {fallbackRelated.map((rel) => (
                <StaggerItem key={`rel-${rel.id}`}>
                  <div className="herbal-card-hover rounded-xl border border-gray-200 hover:border-[#074d1b]/60 bg-white p-3.5 flex flex-col justify-between h-full">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(rel)}
                      className="text-left cursor-pointer group"
                    >
                      <div className="h-32 bg-[#fafafa] rounded-lg border border-gray-100 p-2 flex items-center justify-center mb-3 overflow-hidden">
                        <AnimatedImageReveal
                          src={rel.image}
                          alt={rel.name}
                          className="max-h-24 object-contain group-hover:scale-108 transition-transform duration-300"
                        />
                      </div>
                      <p className="text-[11px] text-gray-500 font-medium truncate">{rel.category}</p>
                      <h3 className="text-xs sm:text-sm font-bold text-gray-900 leading-snug mt-0.5 line-clamp-2 group-hover:text-[#074d1b] transition-colors">
                        {rel.name}
                      </h3>
                    </button>
                    <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#054223] tabular-nums">
                        Rs. {rel.price.toLocaleString()}
                      </span>
                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.94 }}
                        type="button"
                        onClick={() => onAddToCart(rel, 1)}
                        className="btn-sheen px-2.5 py-1.5 rounded-lg bg-[#074d1b] hover:bg-[#053b14] text-white text-[11px] font-bold cursor-pointer"
                      >
                        Add
                      </motion.button>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </ScrollRevealSection>
        )}
      </section>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/*                         DEDICATED SEARCH RESULTS PAGE                      */
/* -------------------------------------------------------------------------- */
export function SearchResultsPage({
  query,
  savedProductIds,
  onSearchSubmit,
  onBackHome,
  onOpenProduct,
  onAddToCart,
  onToggleSave,
}: {
  query: string;
  savedProductIds: string[];
  onSearchSubmit: (newQuery: string) => void;
  onBackHome: () => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty?: number) => void;
  onToggleSave: (product: Product) => void;
}) {
  const [localInput, setLocalInput] = useState(query);

  useEffect(() => {
    setLocalInput(query);
  }, [query]);

  const results = rankSearchProducts(query);

  return (
    <main className="flex-1 bg-white">
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-[#f4fbf1] border-b border-[#d6ebd0] py-6">
        <AmbientBotanicalBackdrop variant="soft" />
        <div className="max-w-[980px] mx-auto px-4 space-y-4 relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-gray-600">
              <button
                type="button"
                onClick={onBackHome}
                className="hover:text-[#054223] font-medium cursor-pointer"
              >
                Home
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-bold text-[#054223]">Search Results</span>
            </div>
            <motion.button
              whileHover={{ x: -2 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 font-bold text-[#074d1b] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Store
            </motion.button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#054223]">
                <MaskedTextReveal>Search Results for &ldquo;{query}&rdquo;</MaskedTextReveal>
              </h1>
              <p className="text-xs text-gray-600 mt-0.5">
                {results.length} {results.length === 1 ? 'herbal product' : 'herbal products'} found
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (localInput.trim()) onSearchSubmit(localInput.trim());
              }}
              className="flex items-center gap-2 w-full sm:w-auto sm:min-w-[320px]"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={localInput}
                  onChange={(e) => setLocalInput(e.target.value)}
                  placeholder="Search another product..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#074d1b]"
                />
              </div>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="submit"
                className="btn-sheen px-4 py-2 rounded-lg bg-[#054223] hover:bg-[#074d1b] text-white text-xs font-bold cursor-pointer shrink-0"
              >
                Search
              </motion.button>
            </form>
          </div>

          {/* Quick Search Suggestions */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-gray-500 font-medium">Popular:</span>
            {[
              'Pure Shilajit',
              'Amla Powder',
              'Neem Powder',
              'Moringa Powder',
              'Ashwagandha',
              'Triphala Churna',
              'Majoon e Ajeeb',
            ].map((term) => (
              <motion.button
                key={term}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => onSearchSubmit(term)}
                className="px-2.5 py-1 rounded-md bg-white border border-[#c7e8bd] text-[#054223] font-semibold hover:bg-[#074d1b] hover:text-white transition-colors cursor-pointer"
              >
                {term}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <ScrollRevealSection className="max-w-[980px] mx-auto px-4 py-8">
        {results.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_PREMIUM }}
            className="text-center py-14 px-4 rounded-2xl border border-gray-200 bg-[#fafafa]"
          >
            <div className="w-14 h-14 rounded-full bg-[#e8f5e3] text-[#074d1b] flex items-center justify-center mx-auto mb-4">
              <Search className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-extrabold text-gray-900">
              No product matched &ldquo;{query}&rdquo;
            </h2>
            <p className="text-xs text-gray-600 mt-1 max-w-md mx-auto">
              Try searching by product name like Pure Shilajit, Herbal Capsules, Amla Powder, Neem Powder, or Ashwagandha.
            </p>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onBackHome}
              className="btn-sheen mt-5 px-5 py-2.5 rounded-lg bg-[#074d1b] hover:bg-[#053b14] text-white text-xs font-bold cursor-pointer"
            >
              Return to Homepage
            </motion.button>
          </motion.div>
        ) : (
          <StaggerGrid
            key={`search-grid-${query}`}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
            stagger={0.05}
          >
            {results.map((product) => {
              const isSaved = savedProductIds.includes(product.id);
              return (
                <StaggerItem key={`search-page-${product.id}`}>
                  <div className="herbal-card-hover relative rounded-2xl border border-gray-200 hover:border-[#074d1b]/60 bg-white p-4 flex flex-col justify-between h-full">
                    {product.badge && (
                      <span className="absolute top-3 left-3 bg-[#e61610] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-md z-10">
                        {product.badge}
                      </span>
                    )}

                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      type="button"
                      onClick={() => onToggleSave(product)}
                      aria-label={isSaved ? 'Remove from saved' : 'Save for later'}
                      className={`absolute top-3 right-3 p-1.5 rounded-lg border transition-colors cursor-pointer z-10 ${
                        isSaved
                          ? 'border-[#dcb555] bg-[#faf6ec] text-[#dcb555]'
                          : 'border-gray-200 bg-white text-gray-400 hover:text-[#074d1b]'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="text-left cursor-pointer group"
                    >
                      <div className="h-40 rounded-xl bg-[#fafafa] border border-gray-100 p-3 flex items-center justify-center mb-3 overflow-hidden">
                        <AnimatedImageReveal
                          src={product.image}
                          alt={product.name}
                          className="max-h-32 object-contain group-hover:scale-108 transition-transform duration-300"
                        />
                      </div>
                      <p className="text-[11px] font-semibold text-[#197254] uppercase tracking-wide truncate">
                        {product.category}
                      </p>
                      <h3 className="font-bold text-sm text-gray-900 leading-snug mt-0.5 line-clamp-2 group-hover:text-[#074d1b] transition-colors">
                        {product.name}
                      </h3>
                      {product.subtitle && (
                        <p className="text-xs text-gray-500 mt-0.5 truncate">{product.subtitle}</p>
                      )}
                      <p className="text-xs text-gray-600 mt-1.5 line-clamp-2">{product.description}</p>
                    </button>

                    <div className="mt-4 pt-3 border-t border-gray-100 space-y-2.5">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-extrabold text-[#054223] tabular-nums">
                          Rs. {product.price.toLocaleString()}
                        </span>
                        {product.originalPrice && (
                          <span className="text-xs text-gray-400 line-through tabular-nums">
                            Rs. {product.originalPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => onOpenProduct(product)}
                          className="py-2 px-2.5 rounded-lg border border-[#074d1b] text-[#074d1b] hover:bg-[#f2faf4] text-xs font-bold cursor-pointer"
                        >
                          View Page
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => onAddToCart(product, 1)}
                          className="btn-sheen py-2 px-2.5 rounded-lg bg-[#074d1b] hover:bg-[#053b14] text-white text-xs font-bold cursor-pointer"
                        >
                          Add to Bag
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </ScrollRevealSection>
    </main>
  );
}

