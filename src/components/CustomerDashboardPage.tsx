import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  MapPin,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { Product, formatStorePrice } from '../data/products';
import { PlacedOrder } from './StoreModals';

export interface SavedCustomerAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  email: string;
  country: string;
  city: string;
  addressLine1: string;
  postalCode: string;
}

export function CustomerDashboardPage({
  orders,
  savedProducts,
  recentlyViewedProducts,
  currency,
  onMoveSavedToCart,
  onToggleSave,
  onOpenProduct,
  onTrackOrder,
  onBackHome,
  onNotify,
}: {
  orders: PlacedOrder[];
  savedProducts: Product[];
  recentlyViewedProducts: Product[];
  currency: 'PKR' | 'USD' | 'AED';
  onMoveSavedToCart: (p: Product) => void;
  onToggleSave: (p: Product) => void;
  onOpenProduct: (p: Product) => void;
  onTrackOrder: (orderId: string) => void;
  onBackHome: () => void;
  onNotify: (msg: string) => void;
}) {
  const [tab, setTab] = useState<'orders' | 'wishlist' | 'addresses'>('orders');
  const [addresses, setAddresses] = useState<SavedCustomerAddress[]>(() => {
    try {
      const raw = localStorage.getItem('karar_matab_saved_addresses');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [newLabel, setNewLabel] = useState('Home');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCountry, setNewCountry] = useState('Pakistan');
  const [newCity, setNewCity] = useState('');
  const [newAddressLine, setNewAddressLine] = useState('');
  const [newPostal, setNewPostal] = useState('');

  const persistAddresses = (next: SavedCustomerAddress[]) => {
    setAddresses(next);
    try {
      localStorage.setItem('karar_matab_saved_addresses', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim() || !newCity.trim() || !newAddressLine.trim()) return;
    const entry: SavedCustomerAddress = {
      id: `addr-${Date.now()}`,
      label: newLabel.trim() || 'Home',
      fullName: newName.trim(),
      phone: newPhone.trim(),
      email: newEmail.trim(),
      country: newCountry,
      city: newCity.trim(),
      addressLine1: newAddressLine.trim(),
      postalCode: newPostal.trim(),
    };
    persistAddresses([entry, ...addresses]);
    setNewName('');
    setNewPhone('');
    setNewEmail('');
    setNewCity('');
    setNewAddressLine('');
    setNewPostal('');
    onNotify('Address saved for fast checkout!');
  };

  return (
    <main className="flex-1 bg-[#f5f7f5] dark:bg-[#0b1610] pb-10">
      <div className="bg-gradient-to-r from-[#043c22] via-[#074d1b] to-[#043c22] text-white py-6">
        <div className="max-w-[980px] mx-auto px-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-[#facc15]" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-xl sm:text-2xl">
                Customer Wellness Hub
              </h1>
              <p className="text-xs text-green-100">
                Manage your orders, wishlist remedies, and saved delivery/billing addresses.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="px-3.5 py-2 rounded-lg bg-[#dcb555] text-[#142611] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#102017] border-b border-gray-200 dark:border-emerald-900">
        <div className="max-w-[980px] mx-auto px-4 flex flex-wrap gap-2 py-2.5">
          {[
            { id: 'orders' as const, label: `My Orders (${orders.length})`, icon: <Package className="w-4 h-4" /> },
            { id: 'wishlist' as const, label: `Wishlist (${savedProducts.length})`, icon: <Bookmark className="w-4 h-4" /> },
            { id: 'addresses' as const, label: `Saved Addresses (${addresses.length})`, icon: <MapPin className="w-4 h-4" /> },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#074d1b] text-white'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-emerald-950'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-[980px] mx-auto px-4 pt-6 space-y-6">
        {tab === 'orders' && (
          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="bg-white dark:bg-[#13241b] rounded-2xl border border-gray-200 dark:border-emerald-900 p-8 text-center space-y-3">
                <ShoppingBag className="w-10 h-10 text-[#074d1b] dark:text-[#facc15] mx-auto" />
                <p className="text-sm font-bold text-gray-900 dark:text-white">No orders placed yet</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Add pure Unani herbal formulations to your basket to place your first order.
                </p>
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.orderId}
                  className="bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-[#054223] dark:text-emerald-300 tabular-nums">
                        #{ord.orderId}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#eef8eb] text-[#074d1b] text-[10px] font-bold">
                        {ord.status}
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">
                      {ord.customerName} · {ord.city} · {ord.address}
                    </p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      {ord.items.map((i) => `${i.name} x${i.quantity}`).join(', ')}
                    </p>
                  </div>
                  <div className="text-right space-y-1.5">
                    <p className="font-extrabold text-sm text-[#054223] dark:text-white tabular-nums">
                      {formatStorePrice(ord.total, currency)}
                    </p>
                    <button
                      type="button"
                      onClick={() => onTrackOrder(ord.orderId)}
                      className="px-3 py-1 rounded-md border border-[#074d1b] dark:border-emerald-700 text-[#074d1b] dark:text-[#facc15] text-[11px] font-bold cursor-pointer"
                    >
                      Live Tracking
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'wishlist' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {savedProducts.length === 0 ? (
              <div className="sm:col-span-3 bg-white dark:bg-[#13241b] rounded-2xl border border-gray-200 dark:border-emerald-900 p-8 text-center text-xs text-gray-500">
                Your wishlist is empty. Tap the bookmark icon on any product to save it here.
              </div>
            ) : (
              savedProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 p-4 flex flex-col justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(p)}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    <img src={p.image} alt={p.name} className="w-14 h-14 object-contain rounded border border-gray-100 bg-white p-1" />
                    <div>
                      <p className="font-bold text-xs text-gray-900 dark:text-white">{p.name}</p>
                      <p className="text-xs font-extrabold text-[#054223] dark:text-emerald-300 mt-0.5 tabular-nums">
                        {formatStorePrice(p.price, currency)}
                      </p>
                    </div>
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onMoveSavedToCart(p)}
                      className="flex-1 py-1.5 rounded bg-[#074d1b] text-white text-xs font-bold cursor-pointer"
                    >
                      Move to Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSave(p)}
                      className="px-2.5 py-1.5 rounded border border-gray-300 dark:border-emerald-800 text-xs text-red-600 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'addresses' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAddAddress}
              className="md:col-span-5 bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 p-5 space-y-3 text-xs"
            >
              <h2 className="font-display font-extrabold text-sm text-[#054223] dark:text-[#facc15] flex items-center gap-1.5">
                <Plus className="w-4 h-4" />
                <span>Add Saved Address</span>
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Label (Home, Office)"
                  className="px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                />
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Full Name *"
                  className="px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="Phone *"
                  className="px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                />
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="Email (optional)"
                  className="px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <input
                  value={newCountry}
                  onChange={(e) => setNewCountry(e.target.value)}
                  placeholder="Country"
                  className="px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                />
                <input
                  required
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="City *"
                  className="px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                />
                <input
                  value={newPostal}
                  onChange={(e) => setNewPostal(e.target.value)}
                  placeholder="Postal Code"
                  className="px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
                />
              </div>
              <input
                required
                value={newAddressLine}
                onChange={(e) => setNewAddressLine(e.target.value)}
                placeholder="Complete Street & House Address *"
                className="w-full px-3 py-2 border rounded-lg dark:bg-[#0b1610] dark:border-emerald-800 dark:text-white"
              />
              <button
                type="submit"
                className="btn-sheen w-full py-2.5 rounded-lg bg-[#074d1b] text-white font-bold cursor-pointer"
              >
                Save Address
              </button>
            </form>

            <div className="md:col-span-7 space-y-3">
              {addresses.length === 0 ? (
                <div className="bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 p-8 text-center text-xs text-gray-500">
                  No saved addresses yet. Save one to auto-fill Checkout in one click.
                </div>
              ) : (
                addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 p-4 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <span className="inline-block px-2 py-0.5 rounded bg-[#eef8eb] text-[#074d1b] font-bold text-[10px]">
                        {addr.label}
                      </span>
                      <p className="font-bold text-gray-900 dark:text-white">
                        {addr.fullName} · {addr.phone}
                      </p>
                      <p className="text-gray-600 dark:text-gray-300">
                        {addr.addressLine1}, {addr.city} {addr.postalCode}, {addr.country}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => persistAddresses(addresses.filter((a) => a.id !== addr.id))}
                      className="p-1.5 rounded text-red-500 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Recently Viewed Quick Strip */}
        {recentlyViewedProducts.length > 0 && (
          <div className="pt-4 border-t border-gray-200 dark:border-emerald-900">
            <h2 className="font-display font-bold text-sm text-gray-800 dark:text-gray-200 mb-3">
              Recently Viewed Remedies
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {recentlyViewedProducts.slice(0, 4).map((p) => (
                <button
                  key={`cust-rv-${p.id}`}
                  type="button"
                  onClick={() => onOpenProduct(p)}
                  className="bg-white dark:bg-[#13241b] rounded-xl border border-gray-200 dark:border-emerald-900 p-2.5 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <img src={p.image} alt={p.name} className="w-10 h-10 object-contain shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{p.name}</p>
                    <p className="text-[11px] font-extrabold text-[#054223] dark:text-emerald-300 tabular-nums">
                      {formatStorePrice(p.price, currency)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
