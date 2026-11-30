import React, { useMemo, useState, useEffect } from 'react';
import {
  Search,
  ShoppingCart,
  MessageCircle,
  Truck,
  ChevronLeft,
  ChevronRight,
  Star,
  Leaf,
  Wallet,
  Headphones,
  Sparkles,
  Check,
  X,
} from 'lucide-react';
import {
  ALL_PRODUCTS,
  BEST_SELLING_TOP,
  BUNDLE_DEALS,
  BUY_AGAIN_PRODUCTS,
  CUSTOM_BASKETS,
  FLASH_OFFER_PRODUCTS,
  HEALTH_CATEGORIES,
  HERO_SLIDES,
  SUPER_DEALS,
  UPCOMING_FORMULATIONS,
  BasketDeal,
  Product,
} from './data/products';
import { CategoryIcon, ScallopedDiscountBadge } from './components/CategoryIcons';
import { CategoryPage } from './components/CategoryPage';
import { SitePages, SitePageId } from './components/SitePages';
import {
  BookRemedyModal,
  CartDrawer,
  CartItem,
  CustomizeBasketModal,
  PlacedOrder,
  ProductQuickViewModal,
  UtilityModal,
  UtilityModalType,
  buildWhatsAppOrderUrl,
} from './components/StoreModals';
import { supabase } from './lib/supabase';

const VALID_SITE_PAGES: SitePageId[] = [
  'remedies',
  'deals',
  'baskets',
  'consult',
  'blog',
  'track',
  'about',
  'contact',
  'faq',
  'privacy',
  'terms',
  'login',
];

export default function App() {
  const [heroIndex, setHeroIndex] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeCategoryPage, setActiveCategoryPage] = useState<string | null>(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#category/')) {
      const slug = hash.replace('#category/', '');
      const found = HEALTH_CATEGORIES.find((c) => c.id === slug);
      return found ? found.name : null;
    }
    return null;
  });
  const [activeSitePage, setActiveSitePage] = useState<SitePageId | null>(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#page/')) {
      const id = hash.replace('#page/', '') as SitePageId;
      return VALID_SITE_PAGES.includes(id) ? id : null;
    }
    return null;
  });
  const [activeNav, setActiveNav] = useState<string>('Custom Baskets');

  // Cart & Orders persisted in localStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('karar_matab_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState<PlacedOrder[]>(() => {
    try {
      const saved = localStorage.getItem('karar_matab_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    BUY_AGAIN_PRODUCTS.map((p) => p.id)
  );
  const [notifiedIds, setNotifiedIds] = useState<string[]>([]);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);

  // Newsletter & Toast
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [customizeBasket, setCustomizeBasket] = useState<BasketDeal | null>(null);
  const [isRemedyModalOpen, setIsRemedyModalOpen] = useState(false);
  const [utilityModal, setUtilityModal] = useState<UtilityModalType>(null);

  useEffect(() => {
    try {
      localStorage.setItem('karar_matab_cart', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('karar_matab_orders', JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    if (!authToken) return;
    fetch('/api/auth/me', {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          setAuthToken(null);
          setUser(null);
          return;
        }
        const data = (await res.json()) as { user?: { name: string; email: string } };
        if (data.user) {
          setUser(data.user);
        }
      })
      .catch(() => {
        // ignore transient network check errors
      });
  }, [authToken]);

  useEffect(() => {
    if (isHeroPaused) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isHeroPaused]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2800);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product: Product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + qty } : i));
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          subtitle: product.subtitle,
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.image,
          quantity: qty,
        },
      ];
    });
    showToast(`Added "${product.name}" to your basket`);
  };

  const handleAddCustomBasket = (
    basket: BasketDeal,
    selectedNames: string[],
    discountedPrice: number
  ) => {
    const customId = `${basket.id}-${selectedNames.join('-')}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === customId);
      if (existing) {
        return prev.map((i) => (i.id === customId ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: customId,
          name: basket.name,
          price: discountedPrice,
          originalPrice: basket.originalPrice,
          image: basket.image,
          quantity: 1,
          customItems: selectedNames,
        },
      ];
    });
    showToast(`Custom 3-piece basket added (30% savings applied!)`);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePlaceOrder = (orderData: Omit<PlacedOrder, 'orderId' | 'createdAt' | 'status'>) => {
    const newOrder: PlacedOrder = {
      ...orderData,
      orderId: `KM-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);

    if (supabase) {
      supabase.auth.getUser().then(({ data }) => {
        supabase
          ?.from('orders')
          .insert({
            order_code: newOrder.orderId,
            user_id: data.user?.id ?? null,
            customer_name: newOrder.customerName,
            phone: newOrder.phone,
            city: newOrder.city,
            address: newOrder.address,
            items: newOrder.items,
            total_pkr: newOrder.total,
            status: newOrder.status,
          })
          .then(() => {
            // saved to Supabase orders table when created
          });
      });
    }

    return newOrder;
  };

  const openProduct = (product: Product) => {
    setQuickViewProduct(product);
    setRecentlyViewedIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 4));
  };

  const recentlyViewedProducts = useMemo(() => {
    const map = new Map(ALL_PRODUCTS.map((p) => [p.id, p]));
    const resolved = recentlyViewedIds
      .map((id) => map.get(id))
      .filter((p): p is Product => Boolean(p));
    return resolved.length >= 4 ? resolved.slice(0, 4) : BUY_AGAIN_PRODUCTS;
  }, [recentlyViewedIds]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q && !activeCategory) return [];
    return ALL_PRODUCTS.filter((p) => {
      const matchesCat = !activeCategory || p.category === activeCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.subtitle && p.subtitle.toLowerCase().includes(q)) ||
        (p.badge && p.badge.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [searchQuery, activeCategory]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#category/')) {
        const slug = hash.replace('#category/', '');
        const found = HEALTH_CATEGORIES.find((c) => c.id === slug);
        setActiveSitePage(null);
        setActiveCategoryPage(found ? found.name : null);
      } else if (hash.startsWith('#page/')) {
        const id = hash.replace('#page/', '') as SitePageId;
        setActiveCategoryPage(null);
        setActiveSitePage(VALID_SITE_PAGES.includes(id) ? id : null);
      } else {
        setActiveCategoryPage(null);
        setActiveSitePage(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const openCategoryPage = (categoryName: string) => {
    const found = HEALTH_CATEGORIES.find((c) => c.name === categoryName);
    setSearchQuery('');
    setActiveCategory(null);
    setActiveSitePage(null);
    setActiveCategoryPage(categoryName);
    if (categoryName === 'Pure Raw Herbs') {
      setActiveNav('Jari Bootiyan');
    }
    if (found) {
      window.history.pushState(null, '', `#category/${found.id}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSitePage = (pageId: SitePageId) => {
    setSearchQuery('');
    setActiveCategory(null);
    setActiveCategoryPage(null);
    setActiveSitePage(pageId);
    const navMap: Partial<Record<SitePageId, string>> = {
      remedies: 'Herbal Remedies',
      baskets: 'Custom Baskets',
      deals: 'Combo Deals',
      consult: 'Hakeem Consult',
      blog: 'Blog',
    };
    if (navMap[pageId]) {
      setActiveNav(navMap[pageId]!);
    }
    window.history.pushState(null, '', `#page/${pageId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHome = (scrollTargetId?: string) => {
    setActiveCategoryPage(null);
    setActiveSitePage(null);
    setActiveCategory(null);
    if (window.location.hash.startsWith('#category/') || window.location.hash.startsWith('#page/')) {
      window.history.pushState(null, '', '#');
    }
    if (scrollTargetId) {
      window.setTimeout(() => scrollToSection(scrollTargetId), 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavClick = (label: string) => {
    setActiveNav(label);
    if (label === 'Herbal Remedies') {
      openSitePage('remedies');
    } else if (label === 'Jari Bootiyan') {
      openCategoryPage('Pure Raw Herbs');
    } else if (label === 'Custom Baskets') {
      openSitePage('baskets');
    } else if (label === 'Combo Deals') {
      openSitePage('deals');
    } else if (label === 'Hakeem Consult') {
      openSitePage('consult');
    } else if (label === 'Blog') {
      openSitePage('blog');
    }
  };

  const handleNotifyMe = (id: string, name: string) => {
    if (notifiedIds.includes(id)) return;
    setNotifiedIds((prev) => [...prev, id]);
    showToast(`We'll notify you as soon as "${name}" launches!`);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterDone(true);
    setNewsletterEmail('');
    showToast('Subscribed to Karar Matab herbal updates & exclusive deals!');
  };

  const currentSlide = HERO_SLIDES[heroIndex];

  const whatsappQuickUrl = buildWhatsAppOrderUrl(
    cart.length > 0
      ? `Assalam-o-Alaikum Karar Matab! I'd like to order:\n${cart
          .map((i) => `- ${i.name} x${i.quantity} (PKR ${(i.price * i.quantity).toLocaleString()})`)
          .join('\n')}`
      : 'Assalam-o-Alaikum Karar Matab! I would like to order a Unani herbal product.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900">
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="bg-[#054223] text-white text-[12px] py-2 border-b border-white/10">
        <div className="max-w-[980px] mx-auto px-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <Truck className="w-4 h-4 text-[#facc15] shrink-0" />
            <span>Free Delivery Over Rs. 2000 | 100% Pure Unani Herbal Care</span>
          </div>
          <div className="flex items-center gap-2 text-[11.5px] text-white/95">
            <button onClick={() => openSitePage('track')} className="hover:text-[#facc15] transition-colors cursor-pointer">
              Track Order
            </button>
            <span className="text-white/40">|</span>
            <button onClick={() => openSitePage('faq')} className="hover:text-[#facc15] transition-colors cursor-pointer">
              Help
            </button>
            <span className="text-white/40">|</span>
            <button onClick={() => openSitePage('login')} className="hover:text-[#facc15] transition-colors cursor-pointer">
              {user ? `Hi, ${user.name}` : 'Login / Register'}
            </button>
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER */}
      <header className="bg-white py-2.5 border-b border-gray-100 sticky top-0 z-40 shadow-2xs">
        <div className="max-w-[980px] mx-auto px-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-4">
          {/* Logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setSearchQuery('');
              goHome();
            }}
            className="flex items-center gap-2 shrink-0"
          >
            <img
              src="/images/logo-leaf.png"
              alt="Karar Matab Logo"
              className="w-11 h-11 object-contain mix-blend-multiply"
            />
            <div className="flex flex-col leading-[0.95] font-display font-extrabold text-[20px] text-[#0c4a22] tracking-tight">
              <span>Karar</span>
              <span>Matab</span>
            </div>
          </a>

          {/* Search Input with Live Individual Results Dropdown */}
          <div className="order-3 sm:order-2 w-full sm:flex-1 sm:max-w-[430px] relative">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setIsSearchFocused(false);
                if (searchQuery.trim()) {
                  scrollToSection('top-search-results');
                }
              }}
              className="relative"
            >
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setIsSearchFocused(false), 180)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchFocused(true);
                }}
                placeholder="Search for products (e.g. Pure Shilajit, Amla Powder)..."
                aria-label="Search for products"
                className="w-full rounded-full border border-gray-300 bg-white pl-4 pr-10 py-1.5 text-[13.5px] text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#074d1b]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#074d1b] cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              )}
            </form>

            {/* Instant Search Dropdown */}
            {isSearchFocused && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-gray-200 shadow-xl z-50 overflow-hidden max-h-[360px] overflow-y-auto">
                {searchQuery.trim() === '' ? (
                  <div className="p-3">
                    <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-2">
                      Popular Searches
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'Pure Shilajit',
                        'Herbal Capsules',
                        'Amla Powder',
                        'Neem Powder',
                        'Moringa Powder',
                        'Majoon e Ajeeb',
                      ].map((term) => (
                        <button
                          key={term}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setSearchQuery(term);
                            setIsSearchFocused(false);
                          }}
                          className="text-xs px-2.5 py-1 rounded-full bg-[#eef8eb] text-[#074d1b] font-semibold hover:bg-[#074d1b] hover:text-white transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="p-4 text-xs text-gray-500 text-center">
                    No herbal product found for &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {filteredProducts.map((product) => (
                      <div
                        key={`drop-${product.id}`}
                        className="flex items-center justify-between gap-2.5 px-3 py-2 hover:bg-[#f3fbf1] transition-colors"
                      >
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            openProduct(product);
                            setIsSearchFocused(false);
                          }}
                          className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-10 h-10 object-contain rounded border border-gray-100 bg-white p-0.5 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-xs font-bold text-gray-900 truncate">{product.name}</p>
                              {product.badge && (
                                <span className="bg-[#e61610] text-white text-[8.5px] font-bold px-1.5 py-0.5 rounded-full leading-none shrink-0">
                                  {product.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-500 tabular-nums">
                              {product.category} · <strong className="text-[#054223]">PKR {product.price.toLocaleString()}</strong>
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleAddToCart(product)}
                          className="bg-[#074d1b] hover:bg-[#053b14] text-white text-[10.5px] font-bold px-2.5 py-1 rounded shrink-0 cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cart + WhatsApp CTA */}
          <div className="order-2 sm:order-3 flex items-center gap-3.5 shrink-0">
            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping cart"
              className="relative p-1.5 text-[#0c4a22] hover:bg-green-50 rounded-full transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-6 h-6 stroke-[2]" />
              <span className="absolute -top-0.5 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#e61610] text-white text-[10.5px] font-bold flex items-center justify-center tabular-nums">
                {totalCartCount}
              </span>
            </button>

            <a
              href={whatsappQuickUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#1db344] hover:bg-[#189b39] text-white font-semibold text-[12.5px] px-3.5 py-2 rounded-md inline-flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 fill-white/15" />
              <span>Order on WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      {/* 3. SUB-NAVIGATION BAR */}
      <nav className="bg-[#0d4834] text-white text-[13px] border-b border-[#6b6d2e]/60">
        <div className="max-w-[980px] mx-auto px-4 flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-5">
          {[
            { id: 'Herbal Remedies', label: 'Herbal Remedies', tag: '[HOT]', tagClass: 'text-[#d96a53]' },
            { id: 'Jari Bootiyan', label: 'Jari Bootiyan', tag: '[NEW]', tagClass: 'text-[#a3cf62]' },
            { id: 'Custom Baskets', label: 'Custom Baskets', tag: '[BUILD YOURS]', isGoldBlock: true },
            { id: 'Combo Deals', label: 'Combo Deals', tag: '[SAVE 30%]', tagClass: 'text-[#a3cf62]' },
            { id: 'Hakeem Consult', label: 'Hakeem Consult', tag: '[FREE]', tagClass: 'text-[#a3cf62]' },
            { id: 'Blog', label: 'Blog' },
          ].map((item) => {
            if (item.isGoldBlock) {
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className="bg-[#dcb555] hover:bg-[#e5bf60] text-[#1c2312] font-semibold px-3.5 py-2 whitespace-nowrap transition-colors cursor-pointer"
                >
                  <span>{item.label}</span>{' '}
                  <span className="font-bold">{item.tag}</span>
                </button>
              );
            }
            const isSelected = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`py-2 whitespace-nowrap transition-colors cursor-pointer ${
                  isSelected ? 'text-[#facc15] font-semibold' : 'text-white/95 hover:text-[#facc15] font-medium'
                }`}
              >
                <span>{item.label}</span>
                {item.tag && <span className={`ml-1 font-semibold ${item.tagClass}`}>{item.tag}</span>}
              </button>
            );
          })}
        </div>
      </nav>

      {/* TOP LIVE SEARCH RESULTS (Shows individual product cards right under the header when searching) */}
      {searchQuery.trim() && (
        <section id="top-search-results" className="bg-[#f3fbf1] py-4 border-b border-[#c7e8bd]">
          <div className="max-w-[980px] mx-auto px-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="font-display font-bold text-sm text-[#054223]">
                Search Results for &ldquo;{searchQuery.trim()}&rdquo; ({filteredProducts.length})
              </h2>
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs font-bold text-[#074d1b] hover:underline cursor-pointer"
              >
                Clear Search
              </button>
            </div>

            {filteredProducts.length === 0 ? (
              <p className="text-xs text-gray-600 py-2">
                No products matched &ldquo;{searchQuery.trim()}&rdquo;. Try Pure Shilajit, Herbal Capsules, Amla Powder, or Neem Powder.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                {filteredProducts.map((product) => (
                  <div
                    key={`top-res-${product.id}`}
                    className="relative bg-white rounded-xl border border-[#c7e8bd] p-2.5 pt-6 flex flex-col justify-between text-center shadow-xs"
                  >
                    {product.badge && (
                      <span className="absolute top-1.5 left-1.5 bg-[#e61610] text-white text-[8.5px] font-bold px-2 py-0.5 rounded-full leading-none">
                        {product.badge}
                      </span>
                    )}
                    <button onClick={() => openProduct(product)} className="cursor-pointer">
                      <img src={product.image} alt={product.name} className="h-16 object-contain mx-auto mb-1.5" />
                      <p className="text-[11.5px] font-bold text-gray-900 leading-tight">{product.name}</p>
                      {product.subtitle && (
                        <p className="text-[10.5px] text-gray-600">{product.subtitle}</p>
                      )}
                    </button>
                    <div>
                      <p className="text-[12px] font-extrabold text-[#054223] my-1 tabular-nums">
                        PKR {product.price.toLocaleString()}
                      </p>
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="w-full bg-[#074d1b] hover:bg-[#053b14] text-white text-[11px] font-bold py-1.5 rounded-md cursor-pointer"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {activeCategoryPage ? (
        <CategoryPage
          categoryName={activeCategoryPage}
          onBackHome={() => goHome()}
          onSelectCategory={(name) => openCategoryPage(name)}
          onOpenProduct={openProduct}
          onAddToCart={(p) => handleAddToCart(p)}
          onBookRemedy={() => openSitePage('consult')}
        />
      ) : activeSitePage ? (
        <SitePages
          page={activeSitePage}
          orders={orders}
          user={user}
          onLogin={(loggedUser, token) => {
            setAuthToken(token);
            setUser(loggedUser);
            showToast(`Welcome, ${loggedUser.name}!`);
          }}
          onLogout={async () => {
            if (authToken) {
              try {
                await fetch('/api/auth/logout', {
                  method: 'POST',
                  headers: { Authorization: `Bearer ${authToken}` },
                });
              } catch {
                // ignore logout request errors
              }
            }
            if (supabase) {
              try {
                await supabase.auth.signOut();
              } catch {
                // ignore supabase signout errors
              }
            }
            setAuthToken(null);
            setUser(null);
            showToast('You have signed out safely.');
          }}
          onBackHome={() => goHome()}
          onNavigatePage={(p) => openSitePage(p)}
          onOpenCategory={(name) => openCategoryPage(name)}
          onOpenProduct={openProduct}
          onAddToCart={(p) => handleAddToCart(p)}
          onAddCustomBasket={handleAddCustomBasket}
        />
      ) : (
        <>
      {/* 4. HERO CAROUSEL BANNER */}
      <section
        onMouseEnter={() => setIsHeroPaused(true)}
        onMouseLeave={() => setIsHeroPaused(false)}
        className="relative overflow-hidden bg-gradient-to-r from-[#023815] via-[#055821] to-[#023b16] text-white"
      >
        {/* Decorative subtle left leaves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-44 opacity-75"
          style={{
            background:
              'radial-gradient(circle at 12% 20%, rgba(120, 210, 50, 0.28), transparent 55%), radial-gradient(circle at 8% 85%, rgba(100, 195, 45, 0.35), transparent 50%)',
          }}
        />
        {/* Auto-changing herbal slide images on right side with smooth crossfade */}
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[56%] hidden md:block overflow-hidden">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.id}
              className={`absolute inset-0 flex justify-end transition-opacity duration-700 ease-in-out ${
                idx === heroIndex ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                src={slide.image}
                alt={`${slide.titleTop} ${slide.titleHighlight}`}
                className="h-full w-full object-cover object-center"
                style={{
                  maskImage: 'linear-gradient(to right, transparent 0%, black 22%, black 100%)',
                  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 22%, black 100%)',
                }}
              />
            </div>
          ))}
        </div>

        {/* Carousel Arrows */}
        <button
          onClick={() => setHeroIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => setHeroIndex((i) => (i + 1) % HERO_SLIDES.length)}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Hero Inner Content */}
        <div className="max-w-[980px] mx-auto px-12 sm:px-16 py-7 sm:py-9 relative z-10">
          <div className="max-w-[500px]">
            <div className="flex items-center gap-4 sm:gap-5">
              <h1 className="font-display font-extrabold text-[30px] sm:text-[38px] leading-[1.08] tracking-tight">
                <span className="block text-white">{currentSlide.titleTop}</span>
                <span className="block text-[#facc15]">{currentSlide.titleHighlight}</span>
              </h1>
              <ScallopedDiscountBadge
                topText={currentSlide.badgeTop}
                mainText={currentSlide.badgeMain}
                bottomText={currentSlide.badgeBottom}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => openSitePage('deals')}
                className="bg-[#facc15] hover:bg-[#eab308] text-[#142611] font-bold text-[12.5px] px-4 py-2 rounded-md inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <span>{currentSlide.primaryCta}</span>
                <span aria-hidden="true">→</span>
              </button>
              <button
                onClick={() => openSitePage('consult')}
                className="bg-[#093e1b]/80 hover:bg-[#0d5225] text-white border border-white/55 font-semibold text-[12.5px] px-4 py-2 rounded-md transition-colors cursor-pointer"
              >
                {currentSlide.secondaryCta}
              </button>
            </div>
          </div>

          {/* Bottom Dots */}
          <div className="flex items-center justify-center gap-2 mt-4">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setHeroIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${
                  idx === heroIndex ? 'bg-[#facc15]' : 'bg-white/85 hover:bg-white'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. SHOP BY HEALTH CATEGORY */}
      <section className="bg-white py-5">
        <div className="max-w-[980px] mx-auto px-4">
          <h2 className="section-heading-lines font-display font-bold text-[18px] sm:text-[20px] text-gray-900 text-center">
            Shop by Health Category
          </h2>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 max-w-[900px] mx-auto mt-4">
            {HEALTH_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  onClick={() => openCategoryPage(cat.name)}
                  className="group flex flex-col items-center text-center cursor-pointer"
                >
                  <div
                    className={`w-[74px] h-[74px] rounded-full bg-[#dde7df] flex items-center justify-center transition-transform group-hover:scale-105 overflow-hidden ${
                      isActive ? 'ring-3 ring-[#074d1b] ring-offset-2' : ''
                    }`}
                  >
                    {cat.iconType === 'herbs-img' ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover scale-115"
                      />
                    ) : (
                      <CategoryIcon type={cat.iconType} />
                    )}
                  </div>
                  <span
                    className={`mt-2 text-[11.5px] font-bold leading-tight ${
                      isActive ? 'text-[#074d1b] underline' : 'text-gray-900'
                    }`}
                  >
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ACTIVE CATEGORY FILTER RESULTS (Appears below categories when filtering by category) */}
      {!searchQuery.trim() && activeCategory && (
        <section id="filtered-results" className="bg-[#f3fbf1] py-5 border-y border-[#c7e8bd]">
          <div className="max-w-[980px] mx-auto px-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="font-bold text-sm text-[#054223]">
                Showing {filteredProducts.length} result{filteredProducts.length === 1 ? '' : 's'}
                {activeCategory ? ` in "${activeCategory}"` : ''}
                {searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}
              </h3>
              <button
                onClick={() => {
                  setActiveCategory(null);
                  setSearchQuery('');
                }}
                className="text-xs font-bold text-[#074d1b] hover:underline cursor-pointer"
              >
                Clear Filter
              </button>
            </div>

            {filteredProducts.length === 0 ? (
              <p className="text-xs text-gray-600 py-3">No remedies matched your filter. Try clearing the search or choosing another category.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                {filteredProducts.map((product) => (
                  <div
                    key={`filt-${product.id}`}
                    className="bg-white rounded-xl border border-[#c7e8bd] p-2.5 flex flex-col justify-between text-center shadow-xs"
                  >
                    <button onClick={() => openProduct(product)} className="cursor-pointer">
                      <img src={product.image} alt={product.name} className="h-16 object-contain mx-auto mb-1.5" />
                      <p className="text-[11.5px] font-bold text-gray-900 leading-tight">{product.name}</p>
                    </button>
                    <div>
                      <p className="text-[12px] font-extrabold text-[#054223] my-1 tabular-nums">
                        PKR {product.price.toLocaleString()}
                      </p>
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="w-full bg-[#074d1b] hover:bg-[#053b14] text-white text-[11px] font-bold py-1.5 rounded-md cursor-pointer"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. TODAY'S DEALS (BUNDLE DEALS + SUPER DEALS) */}
      <section id="todays-deals" className="bg-[#fef4d0] py-5">
        <div className="max-w-[980px] mx-auto px-4">
          <h2 className="section-heading-lines font-display font-bold text-[19px] text-gray-900 text-center">
            Today&apos;s Deals
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-3.5">
            {/* Bundle Deals Box */}
            <div className="bg-white rounded-xl border border-amber-200/80 p-3.5 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="font-display font-extrabold text-[17px] text-gray-900">Bundle Deals</h3>
                <span className="bg-[#f7c547] text-[#221902] text-[10.5px] font-bold px-3 py-1 rounded-full whitespace-nowrap">
                  Save More | Save Rs. 1,000+
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {BUNDLE_DEALS.map((bundle) => (
                  <button
                    key={bundle.id}
                    onClick={() => openProduct(bundle)}
                    className="group text-left cursor-pointer"
                  >
                    <div className="border border-gray-200 rounded-lg p-1.5 h-[74px] flex items-center justify-center bg-white group-hover:border-[#074d1b] transition-colors">
                      <img src={bundle.image} alt={bundle.name} className="max-h-[60px] object-contain" />
                    </div>
                    <div className="flex items-center gap-0.5 mt-1.5 text-[11px]">
                      {[...Array(5)].map((_, idx) => (
                        <Star key={idx} className="w-3 h-3 fill-[#f59e0b] text-[#f59e0b]" />
                      ))}
                      <span className="text-gray-600 ml-0.5 tabular-nums">({bundle.rating?.toFixed(1)})</span>
                    </div>
                    <p className="font-extrabold text-[13px] text-gray-900 mt-0.5 tabular-nums">
                      PKR {bundle.price.toLocaleString()}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Super Deals Box */}
            <div className="bg-white rounded-xl border border-amber-200/80 p-3.5 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="font-display font-extrabold text-[17px] text-gray-900">Super Deals</h3>
                <span className="bg-[#e61610] text-white text-[10.5px] font-bold px-3 py-1 rounded-full whitespace-nowrap">
                  Up to 50% Off
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {SUPER_DEALS.map((deal) => (
                  <button
                    key={deal.id}
                    onClick={() => openProduct(deal)}
                    className="group text-center cursor-pointer"
                  >
                    <div className="relative border border-gray-200 rounded-lg p-1.5 h-[74px] flex items-center justify-center bg-white group-hover:border-[#074d1b] transition-colors">
                      <span className="absolute top-1 left-1 bg-[#e61610] text-white text-[8.5px] font-bold px-2 py-0.5 rounded-full leading-none">
                        {deal.badge}
                      </span>
                      <img src={deal.image} alt={deal.name} className="max-h-[58px] object-contain" />
                    </div>
                    <p className="mt-2 text-[12px] text-gray-800 tabular-nums">
                      <span className="font-bold text-gray-900 mr-1">
                        Rs. {deal.originalPrice?.toLocaleString()}
                      </span>
                      <span className="text-gray-600">PKR {deal.price.toLocaleString()}</span>
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. BUILD YOUR CUSTOM HERBAL BASKET */}
      <section id="custom-baskets" className="bg-[#c7e8bd] py-5">
        <div className="max-w-[980px] mx-auto px-4">
          <h2 className="section-heading-lines font-display font-bold text-[17px] sm:text-[19px] text-gray-900 text-center">
            Build Your Custom Herbal Basket – Pick Any 3 &amp; Save 30%
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3.5">
            {CUSTOM_BASKETS.map((basket) => (
              <div
                key={basket.id}
                className="bg-[#fbf5e0] rounded-xl p-3 flex flex-col items-center text-center border border-[#b5dcb0] shadow-xs"
              >
                <img src={basket.image} alt={basket.name} className="h-[64px] object-contain mb-1.5" />
                <h3 className="text-[12px] font-bold text-gray-900 leading-snug">{basket.name}</h3>
                <p className="text-[13.5px] font-extrabold text-gray-900 my-0.5 tabular-nums">
                  Rs. {basket.price.toLocaleString()}
                </p>
                <button
                  onClick={() => setCustomizeBasket(basket)}
                  className="bg-[#074d1b] hover:bg-[#053b14] text-white text-[11.5px] font-bold px-5 py-1.5 rounded-md mt-1 transition-colors cursor-pointer"
                >
                  Customize Basket
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. TRUST / FEATURES BAR */}
      <section className="bg-[#043c22] text-white py-2.5">
        <div className="max-w-[920px] mx-auto px-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => openCategoryPage('Pure Raw Herbs')}
            className="group flex items-center justify-center gap-2.5 px-3 py-2 rounded-lg border border-transparent transition-all duration-200 hover:bg-[#199e3d] hover:border-green-300/50 hover:-translate-y-0.5 hover:shadow-md cursor-pointer text-left"
          >
            <Leaf className="w-7 h-7 text-[#a3e635] group-hover:text-white transition-colors shrink-0 stroke-[1.75]" />
            <div className="leading-tight">
              <p className="font-extrabold text-[15px] text-white">100%</p>
              <p className="text-[11px] text-green-100/90 group-hover:text-white transition-colors">
                Pure Herbal Products
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => openSitePage('about')}
            className="group flex items-center justify-center gap-2.5 px-3 py-2 rounded-lg border border-transparent transition-all duration-200 hover:bg-[#199e3d] hover:border-green-300/50 hover:-translate-y-0.5 hover:shadow-md cursor-pointer text-left"
          >
            <Truck className="w-7 h-7 text-[#facc15] group-hover:text-white transition-colors shrink-0 stroke-[1.75]" />
            <div className="leading-tight">
              <p className="font-extrabold text-[15px] text-white tabular-nums">250+</p>
              <p className="text-[11px] text-green-100/90 group-hover:text-white transition-colors">
                Happy Customers
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="group flex items-center justify-center gap-2.5 px-3 py-2 rounded-lg border border-transparent transition-all duration-200 hover:bg-[#199e3d] hover:border-green-300/50 hover:-translate-y-0.5 hover:shadow-md cursor-pointer text-left"
          >
            <Wallet className="w-7 h-7 text-[#facc15] group-hover:text-white transition-colors shrink-0 stroke-[1.75]" />
            <div className="leading-tight">
              <p className="font-extrabold text-[15px] text-white">Cash</p>
              <p className="text-[11px] text-green-100/90 group-hover:text-white transition-colors">
                on Delivery
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => openSitePage('contact')}
            className="group flex items-center justify-center gap-2.5 px-3 py-2 rounded-lg border border-transparent transition-all duration-200 hover:bg-[#199e3d] hover:border-green-300/50 hover:-translate-y-0.5 hover:shadow-md cursor-pointer text-left"
          >
            <Headphones className="w-7 h-7 text-[#facc15] group-hover:text-white transition-colors shrink-0 stroke-[1.75]" />
            <div className="leading-tight">
              <p className="font-extrabold text-[15px] text-white">24/7</p>
              <p className="text-[11px] text-green-100/90 group-hover:text-white transition-colors">
                Dedicated Support
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* 9. BEST SELLING & BUY AGAIN / RECENTLY VIEWED */}
      <section className="bg-[#f4f6f5] py-5">
        <div className="max-w-[980px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left 4 cards */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="h-[1px] flex-1 bg-gray-300" />
              <h2 className="font-display font-extrabold text-[13.5px] text-gray-900 whitespace-nowrap">
                Best Selling Herbal Products &amp; Flash Offers
              </h2>
              <span className="h-[1px] flex-1 bg-gray-300" />
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-2 grid grid-cols-2 sm:grid-cols-4 gap-2 shadow-xs">
              {BEST_SELLING_TOP.map((product) => (
                <button
                  key={product.id}
                  onClick={() => openProduct(product)}
                  className="relative border border-gray-200 rounded-lg p-2 pt-5 bg-white hover:border-[#074d1b] text-center flex flex-col items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="absolute top-1 left-1 bg-[#e61610] text-white text-[8px] font-bold px-2 py-0.5 rounded-full leading-none">
                    {product.badge}
                  </span>
                  <img src={product.image} alt={product.name} className="h-[54px] object-contain mb-1.5" />
                  <div>
                    <p className="text-[11px] font-bold text-gray-900 leading-tight">{product.name}</p>
                    <p className="text-[11.5px] font-extrabold text-gray-900 mt-0.5 tabular-nums">
                      PKR {product.price.toLocaleString()}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right 4 cards */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="w-4 h-4 text-[#19b34a] shrink-0" />
              <h2 className="font-display font-extrabold text-[14.5px] text-gray-900">
                Buy Again / Recently Viewed
              </h2>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-2 grid grid-cols-2 sm:grid-cols-4 gap-2 shadow-xs">
              {recentlyViewedProducts.map((product) => (
                <button
                  key={`recent-${product.id}`}
                  onClick={() => openProduct(product)}
                  className="relative border border-gray-200 rounded-lg p-2 pt-5 bg-white hover:border-[#074d1b] text-center flex flex-col items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="absolute top-1 left-1 bg-[#e61610] text-white text-[8px] font-bold px-2 py-0.5 rounded-full leading-none">
                    {product.badge || 'FLASH DEAL'}
                  </span>
                  <img src={product.image} alt={product.name} className="h-[54px] object-contain mb-1.5" />
                  <div>
                    <p className="text-[11px] font-bold text-gray-900 leading-tight">{product.name}</p>
                    <p className="text-[11.5px] font-extrabold text-gray-900 mt-0.5 tabular-nums">
                      PKR {product.price.toLocaleString()}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. BESTSELLING HERBAL PRODUCTS & FLASH OFFERS (6-COLUMN GRID) */}
      <section id="flash-offers-grid" className="bg-[#fdf4d1] py-5">
        <div className="max-w-[980px] mx-auto px-4">
          <h2 className="section-heading-lines font-display font-bold text-[19px] text-gray-900 text-center">
            Bestselling Herbal Products &amp; Flash Offers
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mt-3.5">
            {FLASH_OFFER_PRODUCTS.map((product) => (
              <div
                key={product.id}
                className="relative bg-white rounded-xl border border-amber-200/80 p-2 pt-5 flex flex-col justify-between text-center shadow-xs"
              >
                <span className="absolute top-1.5 left-1.5 bg-[#e61610] text-white text-[8.5px] font-bold px-2 py-0.5 rounded-full leading-none">
                  {product.badge}
                </span>

                <button onClick={() => openProduct(product)} className="cursor-pointer">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-[66px] object-contain mx-auto mb-1.5"
                  />
                  <h3 className="text-[11.5px] font-bold text-gray-900 leading-tight">
                    {product.name}
                  </h3>
                  {product.subtitle && (
                    <p className="text-[11px] font-semibold text-gray-800 leading-tight">
                      {product.subtitle}
                    </p>
                  )}
                </button>

                <div className="mt-1.5">
                  <p className="text-[11px] tabular-nums">
                    {product.originalPrice && (
                      <span className="font-bold text-gray-900 line-through mr-1">
                        Rs. {product.originalPrice.toLocaleString()}
                      </span>
                    )}
                    <span className="text-gray-800 font-semibold">
                      PKR {product.price.toLocaleString()}
                    </span>
                  </p>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="mt-2 w-full bg-[#074d1b] hover:bg-[#053b14] text-white text-[11px] font-bold py-1.5 rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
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

      {/* 11. UPCOMING HERBAL FORMULATIONS */}
      <section className="bg-gradient-to-b from-[#f9df94] to-[#f4c661] py-5">
        <div className="max-w-[980px] mx-auto px-4">
          <h2 className="section-heading-lines font-display font-bold text-[19px] text-gray-900 text-center">
            Upcoming Herbal Formulations
          </h2>
          <p className="text-center text-[11.5px] font-semibold text-gray-800 mb-3">Coming Soon!</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {UPCOMING_FORMULATIONS.map((item) => {
              const isNotified = notifiedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="bg-[#efc66b]/95 border border-[#deb14b] rounded-xl p-2.5 flex items-center gap-3 shadow-xs"
                >
                  <div className="bg-white rounded-lg p-1.5 w-[92px] h-[72px] flex items-center justify-center shrink-0">
                    <img src={item.image} alt={item.name} className="max-h-[60px] object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[12.5px] font-bold text-gray-900 leading-snug mb-2">
                      {item.name}
                    </h3>
                    <button
                      onClick={() => handleNotifyMe(item.id, item.name)}
                      className={`w-full text-[11.5px] font-bold py-1.5 px-4 rounded-md transition-colors inline-flex items-center justify-center gap-1 cursor-pointer ${
                        isNotified
                          ? 'bg-[#19b34a] text-white'
                          : 'bg-[#074d1b] hover:bg-[#053b14] text-white'
                      }`}
                    >
                      {isNotified && <Check className="w-3.5 h-3.5" />}
                      <span>{isNotified ? 'Notified' : 'Notify Me'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
        </>
      )}

      {/* 12. FOOTER */}
      <footer className="bg-[#03331b] text-white mt-auto">
        <div className="max-w-[980px] mx-auto px-4 py-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {/* Brand Column */}
          <div className="flex items-center gap-2.5 self-center">
            <img src="/images/footer-leaf.png" alt="Karar Matab" className="w-14 h-14 object-contain" />
            <div className="flex flex-col leading-[0.95] font-display font-extrabold text-[22px] text-white">
              <span>Karar</span>
              <span>Matab</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-[12.5px] text-white mb-2">Quick Links</h4>
            <ul className="space-y-1 text-[11.5px] text-green-100/85">
              <li>
                <button
                  onClick={() => goHome()}
                  className="hover:text-[#facc15] cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => openSitePage('about')} className="hover:text-[#facc15] cursor-pointer">
                  About Us
                </button>
              </li>
              <li>
                <button onClick={() => openSitePage('contact')} className="hover:text-[#facc15] cursor-pointer">
                  Contact Us
                </button>
              </li>
              <li>
                <button onClick={() => openSitePage('track')} className="hover:text-[#facc15] cursor-pointer">
                  Track Order
                </button>
              </li>
            </ul>
          </div>

          {/* Health Categories */}
          <div>
            <h4 className="font-bold text-[12.5px] text-white mb-2">Health Categories</h4>
            <ul className="space-y-1 text-[11.5px] text-green-100/85">
              <li>
                <button
                  onClick={() => openCategoryPage('Joint & Pain Relief')}
                  className="hover:text-[#facc15] cursor-pointer"
                >
                  Pain Relief
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCategoryPage('Immunity & Stamina')}
                  className="hover:text-[#facc15] cursor-pointer"
                >
                  Immunity Care
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCategoryPage('Herbal Oils')}
                  className="hover:text-[#facc15] cursor-pointer"
                >
                  Herbal Oils
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCategoryPage('Piles & Gut Care')}
                  className="hover:text-[#facc15] cursor-pointer"
                >
                  Women Care
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="font-bold text-[12.5px] text-white mb-2">Customer Support</h4>
            <ul className="space-y-1 text-[11.5px] text-green-100/85">
              <li>
                <button onClick={() => openSitePage('faq')} className="hover:text-[#facc15] cursor-pointer">
                  FAQs
                </button>
              </li>
              <li>
                <button onClick={() => openSitePage('privacy')} className="hover:text-[#facc15] cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => openSitePage('terms')} className="hover:text-[#facc15] cursor-pointer">
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-bold text-[12.5px] text-white mb-2">Newsletter</h4>
            <form onSubmit={handleNewsletterSubmit} className="flex items-stretch">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Enter your email address"
                className="w-full min-w-0 bg-white text-gray-900 text-[11px] px-2.5 py-2 rounded-l-md focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#facc15] hover:bg-[#eab308] text-[#142611] font-bold text-[11.5px] px-3 py-2 rounded-r-md shrink-0 cursor-pointer"
              >
                {newsletterDone ? 'Joined' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Copyright + Social Strip */}
        <div className="bg-[#022714] border-t border-white/10 py-2.5">
          <div className="max-w-[980px] mx-auto px-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-green-100/80">
            <p>&copy; 2026 Karar Matab. All Rights Reserved.</p>
            <div className="flex items-center gap-2">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-6 h-6 rounded bg-[#1877f2] text-white font-bold text-xs flex items-center justify-center hover:opacity-90"
              >
                f
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-6 h-6 rounded bg-[#ff0000] text-white font-bold text-[10px] flex items-center justify-center hover:opacity-90"
              >
                ▶
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-6 h-6 rounded bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white font-bold text-[10px] flex items-center justify-center hover:opacity-90"
              >
                IG
              </a>
              <a
                href={whatsappQuickUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-6 h-6 rounded bg-[#25d366] text-white flex items-center justify-center hover:opacity-90"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#054223] text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-xl border border-green-700 flex items-center gap-2">
          <Check className="w-4 h-4 text-[#facc15] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* MODALS & DRAWERS */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveFromCart}
        onPlaceOrder={handlePlaceOrder}
      />

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CustomizeBasketModal
        basket={customizeBasket}
        onClose={() => setCustomizeBasket(null)}
        onAddCustomBasket={handleAddCustomBasket}
      />

      <BookRemedyModal
        isOpen={isRemedyModalOpen}
        onClose={() => setIsRemedyModalOpen(false)}
      />

      <UtilityModal
        type={utilityModal}
        onClose={() => setUtilityModal(null)}
        orders={orders}
        user={user}
        onLogin={setUser}
        onLogout={() => setUser(null)}
      />
    </div>
  );
}
