import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  EyeOff,
  LayoutGrid,
  Lock,
  LogOut,
  Mail,
  Package,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DEFAULT_HOMEPAGE_SECTIONS,
  HEALTH_CATEGORIES,
  HomepageSectionsConfig,
  Product,
  ProductType,
  StoreConfig,
  TOP_BRANDS,
  formatStorePrice,
} from '../data/products';
import { PlacedOrder } from './StoreModals';

interface AdminAnalytics {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  lowStockCount: number;
  subscribers: number;
  consultations: number;
  reviews: number;
}

const SECTION_LABELS: { key: keyof HomepageSectionsConfig; label: string }[] = [
  { key: 'announcementBar', label: '1. Top Announcement Bar' },
  { key: 'hero', label: '2. Hero Banner Carousel' },
  { key: 'categories', label: '3. Shop by Health Category' },
  { key: 'flashCountdown', label: '4. Flash Sale Countdown Strip' },
  { key: 'todaysDeals', label: "5. Today's Bundle & Super Deals" },
  { key: 'customBaskets', label: '6. Custom 3-Piece Herbal Baskets' },
  { key: 'trustBar', label: '7. Trust & Purity Feature Bar' },
  { key: 'featuredProducts', label: '8. Featured Products' },
  { key: 'bestsellingAndRecent', label: '9. Best Selling & Recently Viewed' },
  { key: 'newArrivals', label: '10. New Herbal Arrivals' },
  { key: 'trendingProducts', label: '11. Trending Unani Remedies' },
  { key: 'flashGrid', label: '12. 6-Column Flash Offers Grid' },
  { key: 'recommendedProducts', label: '13. Recommended Products' },
  { key: 'aiRecommended', label: '14. AI Wellness Concierge' },
  { key: 'topBrands', label: '15. Trusted Unani Brands' },
  { key: 'customerReviews', label: '16. Verified Customer Reviews' },
  { key: 'upcomingFormulations', label: '17. Upcoming Formulations' },
  { key: 'socialShowcase', label: '18. Dispensary & Social Showcase' },
];

export function AdminDashboardPage({
  catalog,
  storeConfig,
  user,
  authToken,
  onLogin,
  onLogout,
  onRefreshCatalog,
  onUpdateConfig,
  onBackHome,
  onNotify,
}: {
  catalog: Product[];
  storeConfig: StoreConfig;
  user: { name: string; email: string } | null;
  authToken: string | null;
  onLogin: (user: { name: string; email: string }, token: string) => void;
  onLogout: () => void;
  onRefreshCatalog: () => Promise<void>;
  onUpdateConfig: (next: StoreConfig) => void;
  onBackHome: () => void;
  onNotify: (msg: string) => void;
}) {
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [authFullName, setAuthFullName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'homepage'>('overview');
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [adminOrders, setAdminOrders] = useState<PlacedOrder[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);

  // Product editor modal/drawer state
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [bulkImportText, setBulkImportText] = useState('');
  const [showBulkBox, setShowBulkBox] = useState(false);

  // Settings form draft
  const [configDraft, setConfigDraft] = useState<StoreConfig>(storeConfig);
  const [savingConfig, setSavingConfig] = useState(false);

  useEffect(() => {
    setConfigDraft(storeConfig);
  }, [storeConfig]);

  useEffect(() => {
    if (authToken) return;
    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((d: { needsSetup?: boolean }) => setNeedsSetup(Boolean(d.needsSetup)))
      .catch(() => setNeedsSetup(false));
  }, [authToken]);

  const loadAdminData = async () => {
    if (!authToken) return;
    setLoadingAdminData(true);
    try {
      const [anaRes, ordRes] = await Promise.all([
        fetch('/api/admin/analytics', { headers: { Authorization: `Bearer ${authToken}` } }),
        fetch('/api/admin/orders', { headers: { Authorization: `Bearer ${authToken}` } }),
      ]);
      if (anaRes.ok) {
        const aData = (await anaRes.json()) as { analytics?: AdminAnalytics };
        if (aData.analytics) setAnalytics(aData.analytics);
      }
      if (ordRes.ok) {
        const oData = (await ordRes.json()) as { orders?: PlacedOrder[] };
        if (Array.isArray(oData.orders)) setAdminOrders(oData.orders);
      }
    } finally {
      setLoadingAdminData(false);
    }
  };

  useEffect(() => {
    if (authToken) {
      loadAdminData();
    }
  }, [authToken]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = needsSetup ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: authFullName.trim(),
          email: authEmail.trim().toLowerCase(),
          password: authPassword,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        token?: string;
        user?: { name: string; email: string };
      };
      if (!res.ok || !data.token || !data.user) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setAuthPassword('');
      onLogin(data.user, data.token);
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !editingProduct) return;
    const isExisting = Boolean(editingProduct.id && catalog.some((p) => p.id === editingProduct.id));
    const url = isExisting ? `/api/products/${encodeURIComponent(editingProduct.id!)}` : '/api/products';
    const method = isExisting ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(editingProduct),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error || 'Failed to save product.');
      return;
    }
    setEditingProduct(null);
    await onRefreshCatalog();
    await loadAdminData();
    onNotify(isExisting ? 'Product updated in database!' : 'New product published to store!');
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      await onRefreshCatalog();
      await loadAdminData();
      onNotify(`Deleted "${name}" from store.`);
    }
  };

  const handleBulkImport = async () => {
    if (!authToken || !bulkImportText.trim()) return;
    try {
      const parsed = JSON.parse(bulkImportText);
      const list = Array.isArray(parsed) ? parsed : parsed.products;
      const res = await fetch('/api/products/bulk-import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ products: list }),
      });
      const data = (await res.json()) as { importedCount?: number; error?: string };
      if (!res.ok) {
        onNotify(data.error || 'Bulk import failed.');
        return;
      }
      setShowBulkBox(false);
      setBulkImportText('');
      await onRefreshCatalog();
      await loadAdminData();
      onNotify(`Imported ${data.importedCount} product(s) successfully!`);
    } catch {
      onNotify('Invalid JSON format. Provide an array of product objects.');
    }
  };

  const handleExportCatalog = () => {
    const blob = new Blob([JSON.stringify(catalog, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `karar-matab-catalog-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Catalog JSON exported!');
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setAdminOrders((prev) =>
        prev.map((o) =>
          o.orderId === orderId ? { ...o, status: status as PlacedOrder['status'] } : o
        )
      );
      onNotify(`Order #${orderId} updated to ${status}`);
    }
  };

  const handleSaveConfig = async () => {
    if (!authToken) return;
    setSavingConfig(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ settings: configDraft }),
      });
      const data = (await res.json()) as { settings?: StoreConfig; error?: string };
      if (res.ok && data.settings) {
        onUpdateConfig(data.settings);
        onNotify('Store & Homepage settings saved!');
      } else {
        onNotify(data.error || 'Could not save settings.');
      }
    } finally {
      setSavingConfig(false);
    }
  };

  const lowStockProducts = catalog.filter(
    (p) => (p.stock ?? 25) <= (p.lowStockThreshold ?? 5)
  );

  if (!authToken || !user) {
    return (
      <main className="flex-1 min-h-[90vh] bg-[#074d1b] flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="max-w-[1100px] w-full bg-[#074d1b] rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0 border border-emerald-800">
          
          {/* LEFT SECTION (approx 58% -> col-span-7) */}
          <div 
            className="lg:col-span-7 p-8 sm:p-12 text-white flex flex-col justify-between relative overflow-hidden bg-cover bg-center"
            style={{ backgroundImage: `url('/images/admin-bg.jpg')` }}
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none z-0" />
            
            <div className="relative z-10">
              {/* Brand Header */}
              <div className="flex items-center gap-3.5 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center p-1 shadow-lg shrink-0">
                  <img src="/images/logo-leaf.png" alt="Karar Matab Logo" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h2 className="font-display font-black text-xl tracking-wide text-white">Karar Matab</h2>
                  <p className="text-[11.5px] font-medium text-amber-300 tracking-wider">Pure Unani Herbal Care</p>
                </div>
              </div>

              {/* Admin Portal Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#dcb555]/20 border border-[#dcb555]/50 text-[#facc15] text-[11.5px] font-bold mb-6 tracking-wide">
                <span className="w-2 h-2 rounded-full bg-[#facc15] animate-pulse" />
                ADMIN PORTAL
              </div>

              {/* Heading */}
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white leading-tight mb-4">
                Welcome to Your <span className="text-[#facc15]">Admin</span> Dashboard
              </h1>
              
              <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed mb-8 max-w-lg">
                Manage products, orders, customers and store operations securely from one central hub.
              </p>

              {/* Four Feature Rows */}
              <div className="space-y-3.5 max-w-md">
                {[
                  { icon: Package, title: 'Products & Inventory', desc: 'Catalog, stock levels & variations' },
                  { icon: ShoppingBag, title: 'Orders & Customers', desc: 'Fulfillment & customer records' },
                  { icon: BarChart3, title: 'Reports & Analytics', desc: 'Revenue, sales & insights' },
                  { icon: Settings, title: 'Store Settings', desc: 'Homepage sections & configurations' },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div key={idx} className="flex items-center gap-4 bg-emerald-950/40 border border-emerald-700/50 rounded-2xl p-4 transition-all hover:border-[#facc15]/50">
                      <div className="w-10 h-10 rounded-xl bg-[#053b14] border border-emerald-600/40 flex items-center justify-center text-[#facc15] shrink-0 shadow-sm">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{item.title}</h4>
                        <p className="text-xs text-emerald-200/80">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="relative z-10 mt-10 pt-4 border-t border-emerald-800 text-xs text-emerald-300/80">
              © 2026 Karar Matab. All rights reserved.
            </div>
          </div>

          {/* RIGHT SECTION (approx 42% -> col-span-5) */}
          <div className="lg:col-span-5 bg-[#fcfbf9] dark:bg-[#13241b] p-8 sm:p-12 flex flex-col justify-between relative shadow-inner">
            <div className="flex items-center justify-end mb-4">
              <button
                type="button"
                onClick={onBackHome}
                className="text-xs font-bold text-[#074d1b] dark:text-emerald-300 hover:underline inline-flex items-center gap-1.5 cursor-pointer bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Website</span>
              </button>
            </div>

            <div className="my-auto py-6">
              {/* Card Header Logo */}
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-white mx-auto flex items-center justify-center p-1.5 shadow-lg mb-3 border border-amber-400/30">
                  <img src="/images/logo-leaf.png" alt="Karar Matab Logo" className="w-full h-full object-contain" />
                </div>
                <h2 className="font-display font-black text-2xl text-gray-900 dark:text-white tracking-wide">
                  Karar Matab
                </h2>
                <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300 tracking-widest uppercase mt-0.5">
                  Pure Unani Herbal Care
                </p>
                <div className="w-16 h-[2px] bg-amber-400 mx-auto my-3" />
                <h3 className="font-display font-extrabold text-xl text-gray-900 dark:text-white mt-1">
                  Admin Login
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Sign in to manage your store</p>
              </div>

              {authError && (
                <div className="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 text-center">
                  {authError}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {needsSetup && (
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1">
                      Administrator Full Name
                    </label>
                    <input
                      value={authFullName}
                      onChange={(e) => setAuthFullName(e.target.value)}
                      placeholder="e.g. Hakeem Tariq"
                      required
                      className="w-full px-4 py-3 text-sm border border-gray-300 dark:border-emerald-800 rounded-xl bg-white dark:bg-[#0b1610] dark:text-white focus:ring-2 focus:ring-[#074d1b] shadow-xs"
                    />
                  </div>
                )}

                <div>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full pl-11 pr-4 py-3.5 text-sm border border-gray-300 dark:border-emerald-800 rounded-xl bg-white dark:bg-[#0b1610] dark:text-white focus:ring-2 focus:ring-[#074d1b] shadow-xs"
                    />
                  </div>
                </div>

                <div>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full pl-11 pr-11 py-3.5 text-sm border border-gray-300 dark:border-emerald-800 rounded-xl bg-white dark:bg-[#0b1610] dark:text-white focus:ring-2 focus:ring-[#074d1b] shadow-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded text-[#074d1b] focus:ring-[#074d1b]" defaultChecked />
                    <span className="text-gray-600 dark:text-gray-300 font-medium">Remember Me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => onNotify('Password reset instructions sent to admin email.')}
                    className="text-[#074d1b] dark:text-amber-400 font-bold hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={authLoading || needsSetup === null}
                  className="btn-sheen w-full py-4 rounded-xl bg-[#074d1b] hover:bg-[#053b14] text-white font-bold text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 mt-3"
                >
                  <span>{authLoading ? 'Verifying...' : needsSetup ? 'Claim Admin Access' : 'Sign In'}</span>
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                </button>
              </form>

              <div className="relative flex py-5 items-center">
                <div className="flex-grow border-t border-gray-200 dark:border-emerald-900" />
                <span className="flex-shrink mx-4 text-gray-400 text-xs uppercase tracking-wider">or</span>
                <div className="flex-grow border-t border-gray-200 dark:border-emerald-900" />
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={onBackHome}
                  className="text-xs font-bold text-[#074d1b] dark:text-emerald-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Website Store</span>
                </button>
              </div>
            </div>

            {/* Security Footer */}
            <div className="mt-8 pt-4 border-t border-gray-200 dark:border-emerald-900/60 flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4 text-[#074d1b] dark:text-amber-400" />
              <span>Secure Admin Access — Your data is safe with us</span>
            </div>
          </div>

        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#f5f7f5] dark:bg-[#0b1610] pb-10">
      {/* Top Bar */}
      <div className="bg-[#043c22] text-white py-5 border-b border-emerald-900">
        <div className="max-w-[1060px] mx-auto px-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#facc15]">
              Store Operations · {user.email}
            </p>
            <h1 className="font-display font-extrabold text-xl sm:text-2xl">
              Karar Matab Admin Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadAdminData}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingAdminData ? 'animate-spin' : ''}`} />
              <span>Sync DB</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="px-3 py-1.5 rounded-lg bg-[#dcb555] text-[#142611] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View Storefront</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg bg-red-600/80 hover:bg-red-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-[#102017] border-b border-gray-200 dark:border-emerald-900">
        <div className="max-w-[1060px] mx-auto px-4 flex flex-wrap gap-2 py-2.5">
          {[
            { id: 'overview' as const, label: 'Overview & Alerts', icon: <BarChart3 className="w-4 h-4" /> },
            { id: 'products' as const, label: `Products (${catalog.length})`, icon: <Package className="w-4 h-4" /> },
            { id: 'orders' as const, label: `Orders (${adminOrders.length})`, icon: <ShoppingBag className="w-4 h-4" /> },
            { id: 'homepage' as const, label: 'Homepage & Store Config', icon: <LayoutGrid className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#074d1b] text-white'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-emerald-950'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-[1060px] mx-auto px-4 pt-6 space-y-6">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                {
                  label: 'Total Revenue',
                  val: formatStorePrice(analytics?.totalRevenue || 0, storeConfig.currency),
                },
                { label: 'Database Orders', val: String(analytics?.totalOrders ?? adminOrders.length) },
                { label: 'Catalog Products', val: String(analytics?.totalProducts ?? catalog.length) },
                {
                  label: 'Low Stock Alerts',
                  val: String(lowStockProducts.length),
                  warn: lowStockProducts.length > 0,
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 p-4 shadow-2xs"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    {kpi.label}
                  </p>
                  <p
                    className={`text-2xl font-extrabold mt-1 tabular-nums ${
                      kpi.warn
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-[#054223] dark:text-emerald-300'
                    }`}
                  >
                    {kpi.val}
                  </p>
                </div>
              ))}
            </div>

            {/* Low Stock Alerts Panel */}
            <div className="bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>Low Stock Alerts ({lowStockProducts.length})</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="text-xs font-bold text-[#074d1b] dark:text-[#facc15] hover:underline cursor-pointer"
                >
                  Manage Inventory →
                </button>
              </div>
              {lowStockProducts.length === 0 ? (
                <p className="text-xs text-gray-600 dark:text-gray-300">
                  All products are adequately stocked above their low-stock thresholds.
                </p>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-emerald-900/60">
                  {lowStockProducts.map((p) => (
                    <div key={p.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={p.image} alt={p.name} className="w-9 h-9 object-contain rounded border border-gray-100 bg-white p-0.5" />
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 dark:text-white truncate">{p.name}</p>
                          <p className="text-[11px] text-gray-500">{p.sku} · {p.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold tabular-nums">
                          {p.stock ?? 0} left
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(p);
                            setActiveTab('products');
                          }}
                          className="text-[#074d1b] dark:text-[#facc15] font-bold hover:underline cursor-pointer"
                        >
                          Restock
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCT MANAGEMENT */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display font-extrabold text-lg text-gray-900 dark:text-white">
                Product Catalog ({catalog.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowBulkBox((v) => !v)}
                  className="px-3 py-2 rounded-lg border border-gray-300 dark:border-emerald-800 bg-white dark:bg-[#13241b] text-xs font-bold text-gray-800 dark:text-gray-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Bulk Import</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCatalog}
                  className="px-3 py-2 rounded-lg border border-gray-300 dark:border-emerald-800 bg-white dark:bg-[#13241b] text-xs font-bold text-gray-800 dark:text-gray-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Bulk Export</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditingProduct({
                      name: '',
                      category: HEALTH_CATEGORIES[0].name,
                      brand: TOP_BRANDS[0].name,
                      productType: 'physical',
                      price: 999,
                      originalPrice: 1299,
                      stock: 25,
                      lowStockThreshold: 5,
                      image: '/images/best-1.png',
                      description: '',
                      benefits: ['100% Pure Unani Herbs'],
                      sizes: ['Standard Pack'],
                      colors: ['Natural'],
                      section: 'flash-grid',
                      isFeatured: false,
                      isNewArrival: true,
                      isTrending: false,
                    })
                  }
                  className="btn-sheen px-4 py-2 rounded-lg bg-[#074d1b] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Product</span>
                </button>
              </div>
            </div>

            {showBulkBox && (
              <div className="bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 p-4 space-y-2.5">
                <p className="text-xs font-bold text-gray-900 dark:text-white">
                  Paste JSON Array of Products (e.g. from Bulk Export)
                </p>
                <textarea
                  rows={5}
                  value={bulkImportText}
                  onChange={(e) => setBulkImportText(e.target.value)}
                  placeholder='[{"name":"Pure Honey Herb","category":"Immunity & Stamina","price":1200,"stock":30}]'
                  className="w-full p-2.5 text-xs font-mono border border-gray-300 dark:border-emerald-800 rounded-lg bg-[#fafafa] dark:bg-[#0b1610] dark:text-white"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBulkBox(false)}
                    className="px-3 py-1.5 rounded border text-xs font-semibold cursor-pointer dark:text-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkImport}
                    className="px-4 py-1.5 rounded bg-[#074d1b] text-white text-xs font-bold cursor-pointer"
                  >
                    Import Products
                  </button>
                </div>
              </div>
            )}

            {editingProduct && (
              <form
                onSubmit={handleSaveProduct}
                className="bg-white dark:bg-[#13241b] rounded-2xl border-2 border-[#074d1b] p-5 space-y-4 shadow-md"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-base text-[#054223] dark:text-[#facc15]">
                    {editingProduct.id ? `Edit: ${editingProduct.name}` : 'Create New Product'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold mb-1 dark:text-gray-200">Product Name *</label>
                    <input
                      required
                      value={editingProduct.name || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 dark:text-gray-200">Category *</label>
                    <select
                      value={editingProduct.category || HEALTH_CATEGORIES[0].name}
                      onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                    >
                      {HEALTH_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 dark:text-gray-200">Product Type</label>
                    <select
                      value={editingProduct.productType || 'physical'}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          productType: e.target.value as ProductType,
                        })
                      }
                      className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                    >
                      <option value="simple">Simple Product</option>
                      <option value="variable">Variable Product</option>
                      <option value="physical">Physical Product</option>
                      <option value="digital">Digital Wellness Guide</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 dark:text-gray-200">Sale Price (PKR) *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={editingProduct.price ?? ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 dark:text-gray-200">Regular Price (PKR)</label>
                    <input
                      type="number"
                      value={editingProduct.originalPrice ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          originalPrice: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 dark:text-gray-200">Stock Quantity</label>
                    <input
                      type="number"
                      min={0}
                      value={editingProduct.stock ?? 25}
                      onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 dark:text-gray-200">SKU</label>
                    <input
                      value={editingProduct.sku || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 dark:text-gray-200">Barcode</label>
                    <input
                      value={editingProduct.barcode || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, barcode: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 dark:text-gray-200">Brand</label>
                    <select
                      value={editingProduct.brand || TOP_BRANDS[0].name}
                      onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                    >
                      {TOP_BRANDS.map((b) => (
                        <option key={b.id} value={b.name}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 dark:text-gray-200">Image Path or URL</label>
                    <input
                      value={editingProduct.image || '/images/best-1.png'}
                      onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 dark:text-gray-200">Sizes (comma separated)</label>
                    <input
                      value={(editingProduct.sizes || []).join(', ')}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          sizes: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 dark:text-gray-200">Colors / Variants (comma separated)</label>
                    <input
                      value={(editingProduct.colors || []).join(', ')}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          colors: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1 dark:text-gray-200">Description</label>
                  <textarea
                    rows={2}
                    value={editingProduct.description || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    className="w-full px-3 py-2 text-xs border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                  />
                </div>

                <div className="flex flex-wrap gap-4 text-xs dark:text-gray-200">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.isFeatured)}
                      onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })}
                      className="accent-[#074d1b]"
                    />
                    Featured
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.isNewArrival)}
                      onChange={(e) => setEditingProduct({ ...editingProduct, isNewArrival: e.target.checked })}
                      className="accent-[#074d1b]"
                    />
                    New Arrival
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.isTrending)}
                      onChange={(e) => setEditingProduct({ ...editingProduct, isTrending: e.target.checked })}
                      className="accent-[#074d1b]"
                    />
                    Trending
                  </label>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="px-4 py-2 rounded-lg border text-xs font-bold cursor-pointer dark:text-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-sheen px-5 py-2 rounded-lg bg-[#074d1b] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Product</span>
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f4fbf1] dark:bg-[#0e1e15] text-[#054223] dark:text-[#facc15] font-bold border-b border-gray-200 dark:border-emerald-900">
                  <tr>
                    <th className="py-3 px-3.5">Product</th>
                    <th className="py-3 px-3.5">SKU / Type</th>
                    <th className="py-3 px-3.5">Category</th>
                    <th className="py-3 px-3.5">Price</th>
                    <th className="py-3 px-3.5">Stock</th>
                    <th className="py-3 px-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-emerald-900/50">
                  {catalog.map((prod) => (
                    <tr key={prod.id} className="hover:bg-gray-50 dark:hover:bg-emerald-950/30">
                      <td className="py-2.5 px-3.5">
                        <div className="flex items-center gap-2.5">
                          <img src={prod.image} alt={prod.name} className="w-9 h-9 object-contain rounded bg-white p-0.5 border border-gray-100" />
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white">{prod.name}</p>
                            <p className="text-[11px] text-gray-500">{prod.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3.5 font-mono text-[11px] text-gray-600 dark:text-gray-300">
                        {prod.sku || prod.id} · {prod.productType || 'physical'}
                      </td>
                      <td className="py-2.5 px-3.5 text-gray-700 dark:text-gray-300">{prod.category}</td>
                      <td className="py-2.5 px-3.5 font-extrabold text-[#054223] dark:text-emerald-300 tabular-nums">
                        {formatStorePrice(prod.price, storeConfig.currency)}
                      </td>
                      <td className="py-2.5 px-3.5 tabular-nums">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            (prod.stock ?? 25) <= (prod.lowStockThreshold ?? 5)
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {prod.stock ?? 25}
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(prod)}
                          className="p-1.5 rounded bg-[#eef8eb] text-[#074d1b] hover:bg-[#074d1b] hover:text-white cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod.id, prod.name)}
                          className="p-1.5 rounded bg-red-50 text-red-600 hover:bg-red-600 hover:text-white cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS MANAGER */}
        {activeTab === 'orders' && (
          <div className="bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 overflow-x-auto">
            {adminOrders.length === 0 ? (
              <div className="p-10 text-center text-xs text-gray-500 dark:text-gray-400">
                No customer orders recorded in the database yet.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f4fbf1] dark:bg-[#0e1e15] text-[#054223] dark:text-[#facc15] font-bold border-b border-gray-200 dark:border-emerald-900">
                  <tr>
                    <th className="py-3 px-3.5">Order ID</th>
                    <th className="py-3 px-3.5">Customer &amp; City</th>
                    <th className="py-3 px-3.5">Payment / Shipping</th>
                    <th className="py-3 px-3.5">Total</th>
                    <th className="py-3 px-3.5">Fulfillment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-emerald-900/50">
                  {adminOrders.map((ord) => (
                    <tr key={ord.orderId}>
                      <td className="py-3 px-3.5 font-extrabold text-[#054223] dark:text-emerald-300 tabular-nums">
                        #{ord.orderId}
                      </td>
                      <td className="py-3 px-3.5">
                        <p className="font-bold text-gray-900 dark:text-white">{ord.customerName}</p>
                        <p className="text-[11px] text-gray-500">{ord.phone} · {ord.city}</p>
                      </td>
                      <td className="py-3 px-3.5 text-[11px] text-gray-600 dark:text-gray-300">
                        {ord.paymentMethod || 'Cash on Delivery'}
                        <br />
                        {ord.shippingMethod || 'Standard Courier'}
                      </td>
                      <td className="py-3 px-3.5 font-extrabold tabular-nums text-gray-900 dark:text-white">
                        {formatStorePrice(ord.total, storeConfig.currency)}
                      </td>
                      <td className="py-3 px-3.5">
                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord.orderId, e.target.value)}
                          className="px-2.5 py-1.5 rounded-md border border-gray-300 dark:border-emerald-800 bg-white dark:bg-[#0b1610] text-xs font-bold text-[#054223] dark:text-[#facc15]"
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Preparing Herbal Pack">Preparing Herbal Pack</option>
                          <option value="Dispatched">Dispatched</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 4: HOMEPAGE SECTIONS & STORE CONFIG */}
        {activeTab === 'homepage' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 p-5 space-y-4">
              <h2 className="font-display font-extrabold text-base text-[#054223] dark:text-[#facc15] flex items-center gap-2">
                <LayoutGrid className="w-4 h-4" />
                <span>Manage All 18 Homepage Sections</span>
              </h2>
              <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                {SECTION_LABELS.map((sec) => {
                  const checked = Boolean(
                    configDraft.sections[sec.key] ?? DEFAULT_HOMEPAGE_SECTIONS[sec.key]
                  );
                  return (
                    <label
                      key={sec.key}
                      className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border cursor-pointer ${
                        checked
                          ? 'bg-[#f4fbf1] dark:bg-emerald-950/60 border-[#a8d69c] dark:border-emerald-700'
                          : 'bg-gray-50 dark:bg-[#0b1610] border-gray-200 dark:border-emerald-950 opacity-75'
                      }`}
                    >
                      <span className="font-semibold text-gray-800 dark:text-gray-200">{sec.label}</span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setConfigDraft({
                            ...configDraft,
                            sections: {
                              ...configDraft.sections,
                              [sec.key]: e.target.checked,
                            },
                          })
                        }
                        className="accent-[#074d1b] w-4 h-4"
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 p-5 space-y-4 text-xs">
              <h2 className="font-display font-extrabold text-base text-[#054223] dark:text-[#facc15] flex items-center gap-2">
                <Settings className="w-4 h-4" />
                <span>Currency, Tax, Shipping &amp; Flash Sale</span>
              </h2>

              <div>
                <label className="block font-semibold mb-1 dark:text-gray-200">Store Display Name</label>
                <input
                  value={configDraft.storeName}
                  onChange={(e) => setConfigDraft({ ...configDraft, storeName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 dark:text-gray-200">Announcement Bar Text</label>
                <input
                  value={configDraft.announcementText}
                  onChange={(e) => setConfigDraft({ ...configDraft, announcementText: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 dark:text-gray-200">Active Currency</label>
                  <select
                    value={configDraft.currency}
                    onChange={(e) =>
                      setConfigDraft({
                        ...configDraft,
                        currency: e.target.value as 'PKR' | 'USD' | 'AED',
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                  >
                    <option value="PKR">PKR (Rs.)</option>
                    <option value="USD">USD ($)</option>
                    <option value="AED">AED (Dirham)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1 dark:text-gray-200">Sales Tax Rate (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={35}
                    step={0.5}
                    value={configDraft.taxRatePercent}
                    onChange={(e) =>
                      setConfigDraft({ ...configDraft, taxRatePercent: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-semibold mb-1 dark:text-gray-200">Free Over (PKR)</label>
                  <input
                    type="number"
                    value={configDraft.freeDeliveryThreshold}
                    onChange={(e) =>
                      setConfigDraft({
                        ...configDraft,
                        freeDeliveryThreshold: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-2.5 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 dark:text-gray-200">Standard Fee</label>
                  <input
                    type="number"
                    value={configDraft.standardShippingFee}
                    onChange={(e) =>
                      setConfigDraft({
                        ...configDraft,
                        standardShippingFee: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-2.5 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 dark:text-gray-200">Express Fee</label>
                  <input
                    type="number"
                    value={configDraft.expressShippingFee}
                    onChange={(e) =>
                      setConfigDraft({
                        ...configDraft,
                        expressShippingFee: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-2.5 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={savingConfig}
                onClick={handleSaveConfig}
                className="btn-sheen w-full py-3 rounded-lg bg-[#074d1b] hover:bg-[#053b14] text-white font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{savingConfig ? 'Saving Configuration...' : 'Save & Apply to Storefront'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
