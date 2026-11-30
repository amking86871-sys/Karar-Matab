import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  CheckCircle2,
  MessageCircle,
  Truck,
  PackageCheck,
  Sparkles,
  UserCheck,
  ShieldCheck,
  Phone,
  MapPin,
  User,
} from 'lucide-react';
import {
  BASKET_PICK_OPTIONS,
  BasketDeal,
  HEALTH_CATEGORIES,
  Product,
} from '../data/products';

export interface CartItem {
  id: string;
  name: string;
  subtitle?: string;
  price: number;
  originalPrice?: number;
  image: string;
  quantity: number;
  customItems?: string[];
}

export interface PlacedOrder {
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  items: CartItem[];
  total: number;
  createdAt: string;
  status: 'Confirmed' | 'Preparing Herbal Pack' | 'Dispatched';
}

export function buildWhatsAppOrderUrl(text: string) {
  return `https://wa.me/923001234567?text=${encodeURIComponent(text)}`;
}

/* -------------------------------------------------------------------------- */
/*                                CART DRAWER                                 */
/* -------------------------------------------------------------------------- */
export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onPlaceOrder,
}: {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onPlaceOrder: (order: Omit<PlacedOrder, 'orderId' | 'createdAt' | 'status'>) => PlacedOrder;
}) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<PlacedOrder | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeDeliveryThreshold = 2000;
  const deliveryFee = subtotal === 0 || subtotal >= freeDeliveryThreshold ? 0 : 200;
  const total = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, freeDeliveryThreshold - subtotal);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !city.trim() || !address.trim()) {
      setError('Please complete your name, phone number, city, and delivery address.');
      return;
    }
    setError('');
    const order = onPlaceOrder({
      customerName: name.trim(),
      phone: phone.trim(),
      city: city.trim(),
      address: address.trim(),
      items,
      total,
    });
    setCompletedOrder(order);
    setStep('success');
  };

  const resetAndClose = () => {
    setStep('cart');
    setCompletedOrder(null);
    onClose();
  };

  const whatsappSummary =
    items.length > 0
      ? `Assalam-o-Alaikum Karar Matab! I would like to order:\n${items
          .map((i) => `- ${i.name} x${i.quantity} (PKR ${(i.price * i.quantity).toLocaleString()})`)
          .join('\n')}\nTotal: PKR ${total.toLocaleString()} (Cash on Delivery)`
      : 'Assalam-o-Alaikum Karar Matab! I would like to inquire about your Unani herbal remedies.';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]" onClick={resetAndClose}>
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#054223] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-yellow-400" />
            <h2 className="font-bold text-base">
              {step === 'cart' && `Your Herbal Basket (${items.reduce((s, i) => s + i.quantity, 0)})`}
              {step === 'checkout' && 'Cash on Delivery Checkout'}
              {step === 'success' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            onClick={resetAndClose}
            aria-label="Close cart"
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 'cart' && (
          <>
            <div className="bg-[#fef4d0] px-5 py-2.5 border-b border-amber-200/70 text-xs font-medium text-[#143d1f] flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#074d1b] shrink-0" />
              {subtotal >= freeDeliveryThreshold ? (
                <span>Congratulations! You qualify for <strong>FREE Delivery</strong>.</span>
              ) : (
                <span>
                  Add <strong>PKR {remainingForFree.toLocaleString()}</strong> more for Free Delivery over Rs. 2,000!
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {items.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <div className="w-16 h-16 rounded-full bg-[#e8f5e3] text-[#074d1b] flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <p className="font-bold text-gray-800 text-base mb-1">Your herbal basket is empty</p>
                  <p className="text-sm text-gray-500 mb-5">
                    Explore pure Unani remedies, bundle deals, or build a custom 3-piece basket to save 30%.
                  </p>
                  <button
                    onClick={resetAndClose}
                    className="px-5 py-2.5 rounded-lg bg-[#074d1b] text-white text-sm font-semibold hover:bg-[#053b14] transition-colors cursor-pointer"
                  >
                    Browse Herbal Remedies
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 p-3 rounded-xl border border-gray-200 bg-white shadow-xs"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-contain rounded-lg bg-[#fafafa] border border-gray-100 p-1 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm text-gray-900 truncate">{item.name}</h3>
                      {item.subtitle && <p className="text-xs text-gray-500">{item.subtitle}</p>}
                      {item.customItems && (
                        <p className="text-[11px] text-[#074d1b] mt-0.5 line-clamp-2">
                          Includes: {item.customItems.join(', ')}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <span className="font-bold text-sm text-[#054223] tabular-nums">
                          PKR {(item.price * item.quantity).toLocaleString()}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label="Decrease quantity"
                            className="w-6 h-6 rounded border border-gray-200 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold tabular-nums">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label="Increase quantity"
                            className="w-6 h-6 rounded border border-gray-200 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => onRemove(item.id)}
                            aria-label="Remove item"
                            className="ml-1 p-1 text-gray-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-5 border-t border-gray-200 bg-gray-50 space-y-3">
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-medium tabular-nums">PKR {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery</span>
                    <span className="font-medium text-[#074d1b] tabular-nums">
                      {deliveryFee === 0 ? 'FREE' : `PKR ${deliveryFee}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-gray-900 pt-1.5 border-t border-gray-200">
                    <span>Total (COD)</span>
                    <span className="tabular-nums">PKR {total.toLocaleString()}</span>
                  </div>
                </div>
                <button
                  onClick={() => setStep('checkout')}
                  className="w-full py-2.5 rounded-lg bg-[#074d1b] hover:bg-[#053b14] text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  Proceed to Cash on Delivery Checkout
                </button>
                <a
                  href={buildWhatsAppOrderUrl(whatsappSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-lg bg-[#19b34a] hover:bg-[#159a3f] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Order Directly on WhatsApp
                </a>
              </div>
            )}
          </>
        )}

        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col justify-between p-5 overflow-y-auto">
            <div className="space-y-4">
              <div className="rounded-lg bg-[#eef8eb] border border-[#c7e8bd] p-3 text-xs text-[#074d1b] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Pay with Cash on Delivery anywhere in Pakistan. Total payable: <strong>PKR {total.toLocaleString()}</strong></span>
              </div>
              {error && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Muhammad Ahmed"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#074d1b]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Mobile / WhatsApp Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#074d1b]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lahore, Karachi, Islamabad, Rawalpindi..."
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#074d1b]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Complete Street Address</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <textarea
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House #, Street, Sector / Mohalla, Landmark"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#074d1b]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 space-y-2 border-t border-gray-200 mt-4">
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#074d1b] hover:bg-[#053b14] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Confirm Order (PKR {total.toLocaleString()})
              </button>
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="w-full py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold text-xs hover:bg-gray-50 cursor-pointer"
              >
                Back to Basket
              </button>
            </div>
          </form>
        )}

        {step === 'success' && completedOrder && (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-[#e3f7df] text-[#074d1b] flex items-center justify-center mb-4">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">JazakAllah! Order Confirmed</h3>
            <p className="text-sm text-gray-600 mt-1">
              Tracking ID: <strong className="text-[#074d1b] tabular-nums">{completedOrder.orderId}</strong>
            </p>
            <div className="w-full mt-5 p-4 rounded-xl bg-[#fef4d0]/60 border border-amber-200 text-left text-xs space-y-1.5 text-gray-700">
              <p><strong>Customer:</strong> {completedOrder.customerName} ({completedOrder.phone})</p>
              <p><strong>Delivery:</strong> {completedOrder.address}, {completedOrder.city}</p>
              <p><strong>Payment:</strong> Cash on Delivery — <span className="font-bold text-[#054223]">PKR {completedOrder.total.toLocaleString()}</span></p>
              <p className="text-[#074d1b] pt-1">You can track this order anytime via &ldquo;Track Order&rdquo; in the top menu.</p>
            </div>
            <button
              onClick={resetAndClose}
              className="mt-6 w-full py-2.5 rounded-lg bg-[#074d1b] text-white font-bold text-sm hover:bg-[#053b14] cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           PRODUCT QUICK VIEW MODAL                         */
/* -------------------------------------------------------------------------- */
export function ProductQuickViewModal({
  product,
  onClose,
  onAddToCart,
}: {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, qty: number) => void;
}) {
  const [qty, setQty] = useState(1);
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]" onClick={onClose}>
      <div
        className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#054223] text-white">
          <span className="text-xs font-semibold uppercase tracking-wider text-yellow-300">{product.category}</span>
          <button onClick={onClose} aria-label="Close modal" className="p-1 rounded-full hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid sm:grid-cols-2 gap-6 items-center">
          <div className="relative bg-[#fafafa] border border-gray-200 rounded-xl p-4 flex items-center justify-center h-52">
            {product.badge && (
              <span className="absolute top-2.5 left-2.5 bg-[#e61610] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                {product.badge}
              </span>
            )}
            <img src={product.image} alt={product.name} className="max-h-40 object-contain" />
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="text-lg font-extrabold text-gray-900 leading-tight">{product.name}</h3>
              {product.subtitle && <p className="text-xs text-gray-500 mt-0.5">{product.subtitle}</p>}
            </div>

            <div className="flex items-baseline gap-2.5">
              {product.originalPrice && (
                <span className="text-sm text-gray-400 line-through tabular-nums">
                  Rs. {product.originalPrice.toLocaleString()}
                </span>
              )}
              <span className="text-xl font-extrabold text-[#054223] tabular-nums">
                PKR {product.price.toLocaleString()}
              </span>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">{product.description}</p>

            <ul className="space-y-1">
              {product.benefits.map((b) => (
                <li key={b} className="text-xs text-gray-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#19b34a] shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-2.5 py-1.5 text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-sm font-bold tabular-nums">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="px-2.5 py-1.5 text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                onClick={() => {
                  onAddToCart(product, qty);
                  onClose();
                }}
                className="flex-1 py-2 px-4 rounded-lg bg-[#074d1b] hover:bg-[#053b14] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           CUSTOMIZE BASKET MODAL                           */
/* -------------------------------------------------------------------------- */
export function CustomizeBasketModal({
  basket,
  onClose,
  onAddCustomBasket,
}: {
  basket: BasketDeal | null;
  onClose: () => void;
  onAddCustomBasket: (basket: BasketDeal, selectedNames: string[], discountedPrice: number) => void;
}) {
  const [selected, setSelected] = useState<string[]>(basket ? basket.defaultItems : []);

  React.useEffect(() => {
    if (basket) setSelected(basket.defaultItems);
  }, [basket]);

  if (!basket) return null;

  const toggleItem = (name: string) => {
    if (selected.includes(name)) {
      setSelected(selected.filter((x) => x !== name));
    } else if (selected.length < 3) {
      setSelected([...selected, name]);
    } else {
      setSelected([...selected.slice(1), name]);
    }
  };

  const sumOriginal = selected.reduce((acc, name) => {
    const found = BASKET_PICK_OPTIONS.find((o) => o.name === name);
    return acc + (found ? found.price : 1499);
  }, 0);
  const discountedTotal = selected.length === 3 ? Math.round(sumOriginal * 0.7) : basket.price;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]" onClick={onClose}>
      <div
        className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-gray-200 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#054223] text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base">{basket.name}</h3>
            <p className="text-xs text-green-200">Pick any 3 pure Unani items & save 30% automatically</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3">
          {BASKET_PICK_OPTIONS.map((opt) => {
            const isPicked = selected.includes(opt.name);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleItem(opt.name)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col items-center text-center ${
                  isPicked
                    ? 'border-[#074d1b] bg-[#e9f8e6] ring-2 ring-[#074d1b]/30'
                    : 'border-gray-200 bg-white hover:border-green-300'
                }`}
              >
                <img src={opt.image} alt={opt.name} className="h-14 object-contain mb-2" />
                <span className="text-xs font-bold text-gray-900">{opt.name}</span>
                <span className="text-[11px] text-gray-500 tabular-nums">PKR {opt.price.toLocaleString()}</span>
                <span
                  className={`mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isPicked ? 'bg-[#074d1b] text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {isPicked ? 'Selected' : 'Select'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="px-5 py-4 bg-[#fef4d0] border-t border-amber-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-gray-700 font-medium">
              Selected ({selected.length}/3):{' '}
              <span className="font-bold text-[#054223]">{selected.join(' + ') || 'Choose 3 items'}</span>
            </p>
            <p className="text-sm font-extrabold text-[#054223] tabular-nums">
              Basket Price: PKR {discountedTotal.toLocaleString()}{' '}
              <span className="text-xs font-normal text-gray-500 line-through">PKR {sumOriginal.toLocaleString()}</span>
              <span className="ml-2 text-xs text-red-600 font-bold">30% OFF</span>
            </p>
          </div>
          <button
            disabled={selected.length !== 3}
            onClick={() => {
              onAddCustomBasket(basket, selected, discountedTotal);
              onClose();
            }}
            className="px-5 py-2.5 rounded-lg bg-[#074d1b] hover:bg-[#053b14] disabled:opacity-40 text-white font-bold text-sm transition-colors cursor-pointer"
          >
            Add Custom Basket to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           BOOK YOUR REMEDY MODAL                           */
/* -------------------------------------------------------------------------- */
export function BookRemedyModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [concern, setConcern] = useState(HEALTH_CATEGORIES[0].name);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="bg-[#054223] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <h3 className="font-bold text-base">Book Your Unani Remedy Consultation</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-[#19b34a] mx-auto" />
            <h4 className="font-bold text-lg text-gray-900">Consultation Request Booked!</h4>
            <p className="text-sm text-gray-600">
              Our senior Hakeem at Karar Matab will contact <strong>{name}</strong> on <strong>{phone}</strong> regarding{' '}
              <strong>{concern}</strong> within 2 hours.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="mt-2 px-6 py-2 rounded-lg bg-[#074d1b] text-white font-bold text-sm cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
            <p className="text-xs text-gray-600">
              Share your wellness goals and receive a personalized 100% pure Unani herbal prescription.
            </p>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Your Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#074d1b]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">WhatsApp / Phone Number</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03XX-XXXXXXX"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#074d1b]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Health Category</label>
              <select
                value={concern}
                onChange={(e) => setConcern(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#074d1b]"
              >
                {HEALTH_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
                <option value="Women Care 2026">Women Care 2026</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Symptoms or Notes (Optional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Briefly describe how we can help..."
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#074d1b]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#074d1b] hover:bg-[#053b14] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Book Remedy Consultation
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                     UTILITY MODAL (TRACK / LOGIN / INFO)                   */
/* -------------------------------------------------------------------------- */
export type UtilityModalType =
  | null
  | 'track'
  | 'help'
  | 'auth'
  | 'blog'
  | 'about'
  | 'contact'
  | 'faq'
  | 'privacy'
  | 'terms';

export function UtilityModal({
  type,
  onClose,
  orders,
  user,
  onLogin,
  onLogout,
}: {
  type: UtilityModalType;
  onClose: () => void;
  orders: PlacedOrder[];
  user: { name: string; email: string } | null;
  onLogin: (user: { name: string; email: string }) => void;
  onLogout: () => void;
}) {
  const [orderQuery, setOrderQuery] = useState('');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [isRegister, setIsRegister] = useState(false);

  if (!type) return null;

  const matchedOrder =
    orders.find((o) => o.orderId.toLowerCase() === orderQuery.trim().toLowerCase()) ||
    (orderQuery.trim() === '' && orders.length > 0 ? orders[0] : null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55" onClick={onClose}>
      <div
        className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#054223] text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-bold text-base">
            {type === 'track' && 'Track Your Order'}
            {type === 'help' && 'Karar Matab Customer Help'}
            {type === 'auth' && (user ? 'Your Account' : isRegister ? 'Create Account' : 'Login to Karar Matab')}
            {type === 'blog' && 'Unani Hikmat Wellness Journal'}
            {type === 'about' && 'About Karar Matab'}
            {type === 'contact' && 'Contact Karar Matab'}
            {type === 'faq' && 'Frequently Asked Questions'}
            {type === 'privacy' && 'Privacy Policy'}
            {type === 'terms' && 'Terms & Conditions'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[75vh] overflow-y-auto space-y-4 text-sm text-gray-700">
          {type === 'track' && (
            <>
              <div className="flex gap-2">
                <input
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                  placeholder="Enter Order ID (e.g. KM-2026-1042)"
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#074d1b]"
                />
              </div>
              {matchedOrder ? (
                <div className="p-4 rounded-xl bg-[#f3fbf1] border border-[#c7e8bd] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#054223] flex items-center gap-1.5">
                      <PackageCheck className="w-4 h-4" />
                      {matchedOrder.orderId}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#074d1b] text-white">
                      {matchedOrder.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">
                    Recipient: {matchedOrder.customerName} · {matchedOrder.city}
                  </p>
                  <p className="text-xs font-semibold text-gray-800 tabular-nums">
                    Total (COD): PKR {matchedOrder.total.toLocaleString()}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-gray-500">
                  Place an order through the cart to receive your live tracking ID, or enter your order ID above.
                </p>
              )}
            </>
          )}

          {type === 'auth' && (
            <>
              {user ? (
                <div className="space-y-4 text-center py-3">
                  <div className="w-12 h-12 rounded-full bg-[#e3f7df] text-[#074d1b] flex items-center justify-center mx-auto">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      onLogout();
                      onClose();
                    }}
                    className="px-5 py-2 rounded-lg border border-red-300 text-red-600 font-semibold text-xs hover:bg-red-50 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!authEmail.trim()) return;
                    onLogin({
                      name: authName.trim() || authEmail.split('@')[0],
                      email: authEmail.trim(),
                    });
                    onClose();
                  }}
                  className="space-y-3"
                >
                  {isRegister && (
                    <div>
                      <label className="block text-xs font-semibold mb-1">Full Name</label>
                      <input
                        required
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#074d1b] text-white font-bold text-sm cursor-pointer"
                  >
                    {isRegister ? 'Create Account' : 'Sign In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRegister((v) => !v)}
                    className="w-full text-xs text-[#074d1b] font-semibold hover:underline cursor-pointer"
                  >
                    {isRegister ? 'Already have an account? Login' : 'New to Karar Matab? Register here'}
                  </button>
                </form>
              )}
            </>
          )}

          {type === 'help' && (
            <div className="space-y-3">
              <p><strong>Free Nationwide Delivery:</strong> Free shipping on all orders above PKR 2,000.</p>
              <p><strong>24/7 Herbal Support:</strong> Message us directly via the green WhatsApp button for dosage guidance or custom prescriptions.</p>
              <p><strong>Cash on Delivery:</strong> Pay in cash right at your doorstep after inspecting your sealed parcel.</p>
            </div>
          )}

          {type === 'blog' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#fef4d0]/60 border border-amber-200">
                <h4 className="font-bold text-[#054223]">Benefits of Pure Himalayan Shilajit in Daily Vitality</h4>
                <p className="text-xs text-gray-600 mt-1">
                  Rich in fulvic acid and 84 trace minerals, authentic Unani Shilajit supports cellular stamina, joint resilience, and natural recovery.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#eef8eb] border border-[#c7e8bd]">
                <h4 className="font-bold text-[#054223]">Triphala & Majoon e Ajeeb for Seasonal Gut Balance</h4>
                <p className="text-xs text-gray-600 mt-1">
                  Classical Unani formulations balance Mizaj (temperament) gently without synthetic laxatives or harsh stimulants.
                </p>
              </div>
            </div>
          )}

          {type === 'about' && (
            <p className="leading-relaxed">
              <strong>Karar Matab</strong> is dedicated to 100% pure Unani herbal care, uniting centuries-old classical Hikmat formulations with hygienic small-batch preparation and transparent botanical sourcing across Pakistan.
            </p>
          )}

          {type === 'contact' && (
            <div className="space-y-2">
              <p><strong>WhatsApp & Order Desk:</strong> +92 300 1234567 (24/7 Support)</p>
              <p><strong>Email:</strong> care@kararmatab.pk</p>
              <p><strong>Matab Dispensary:</strong> Lahore, Pakistan — Nationwide Cash on Delivery</p>
            </div>
          )}

          {type === 'faq' && (
            <div className="space-y-2.5 text-xs">
              <p><strong>Q: Are Karar Matab remedies 100% herbal?</strong><br />Yes, every formulation is prepared using pure botanicals, roots, seeds, and oils with zero artificial steroids.</p>
              <p><strong>Q: How long does delivery take?</strong><br />2–4 working days nationwide via Cash on Delivery. Orders over Rs. 2,000 ship free.</p>
            </div>
          )}

          {type === 'privacy' && (
            <p className="text-xs leading-relaxed">
              Your name, phone number, and delivery address are used strictly to process Cash on Delivery orders and Hakeem consultation requests. We never sell or share customer details with third parties.
            </p>
          )}

          {type === 'terms' && (
            <p className="text-xs leading-relaxed">
              All Karar Matab herbal products are traditional Unani wellness formulations. Sealed packs may be exchanged within 7 days of delivery if damaged in transit.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
