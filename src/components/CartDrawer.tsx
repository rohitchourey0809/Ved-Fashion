import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { buildCartWhatsAppUrl, formatINR } from '../utils/format';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    products,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    resolveMediaUrl,
    settings,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  if (!isCartOpen) return null;

  const resolvedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { item, product } : null;
    })
    .filter((entry): entry is { item: typeof cart[number]; product: Product } => entry !== null);

  const subtotal = resolvedItems.reduce((sum, { item, product }) => sum + product.sellingPrice * item.quantity, 0);
  const totalMrp = resolvedItems.reduce((sum, { item, product }) => sum + product.originalPrice * item.quantity, 0);
  const totalSavings = Math.max(0, totalMrp - subtotal);
  const whatsappUrl = buildCartWhatsAppUrl(settings.whatsappNumber, resolvedItems, {
    name: customerName.trim(),
    phone: customerPhone.trim(),
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#D4AF37]/30 bg-[#111113] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#D4AF37]/20 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#D4AF37]" />
            <h2 className="font-serif text-lg font-semibold tracking-wider text-[#FAF8F5]">
              Shopping Bag ({resolvedItems.reduce((s, r) => s + r.item.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close Bag"
            className="rounded-full p-1.5 text-[#C8BEA9] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {resolvedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-12 w-12 text-[#D4AF37]/40 mb-3" />
              <p className="font-serif text-lg text-[#FAF8F5]">Your boutique bag is empty</p>
              <p className="mt-1 text-xs text-[#8C8374]">Explore our heritage couture and add your favorite pieces.</p>
              <Link
                to="/shop"
                onClick={() => setIsCartOpen(false)}
                className="mt-5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B08729] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0B0C]"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            resolvedItems.map(({ item, product }) => {
              const imgUrl = resolveMediaUrl(product.images[0]);
              return (
                <div
                  key={`${item.productId}-${item.size}-${item.color.name}`}
                  className="flex gap-4 rounded-xl border border-white/10 bg-[#18181B] p-3"
                >
                  <Link
                    to={`/product/${product.id}`}
                    onClick={() => setIsCartOpen(false)}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#0B0B0C]"
                  >
                    {imgUrl && <img src={imgUrl} alt={product.name} className="h-full w-full object-cover" />}
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${product.id}`}
                          onClick={() => setIsCartOpen(false)}
                          className="font-serif text-sm font-semibold text-[#FAF8F5] hover:text-[#D4AF37] line-clamp-1"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.size, item.color.name)}
                          aria-label="Remove item"
                          className="text-[#8C8374] hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-[#B9B0A0]">
                        <span>Size: {item.size}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full border border-white/30"
                            style={{ backgroundColor: item.color.hex }}
                          />
                          {item.color.name}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-white/15 bg-[#0B0B0C]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.size, item.color.name, item.quantity - 1)
                          }
                          className="p-1.5 text-[#C8BEA9] hover:text-[#D4AF37]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold text-[#FAF8F5]">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.size, item.color.name, item.quantity + 1)
                          }
                          className="p-1.5 text-[#C8BEA9] hover:text-[#D4AF37]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#F6E299]">
                        {formatINR(product.sellingPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Summary & WhatsApp Checkout */}
        {resolvedItems.length > 0 && (
          <div className="border-t border-[#D4AF37]/25 bg-[#0E0E10] px-6 py-5 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#B9B0A0]">
                <span>MRP Total</span>
                <span>{formatINR(totalMrp)}</span>
              </div>
              <div className="flex justify-between text-emerald-400">
                <span>Boutique Savings</span>
                <span>-{formatINR(totalSavings)}</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-[#F6E299]">
                <span>Order Total</span>
                <span>{formatINR(subtotal)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Name"
                className="rounded-lg border border-white/15 bg-[#141416] px-3 py-2 text-xs text-[#FAF8F5] placeholder-[#8C8374] focus:border-[#D4AF37] focus:outline-none"
              />
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Your Mobile Number"
                className="rounded-lg border border-white/15 bg-[#141416] px-3 py-2 text-xs text-[#FAF8F5] placeholder-[#8C8374] focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#25D366] to-[#128C7E] px-5 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-lg hover:brightness-110 transition-all"
            >
              <MessageCircle className="h-4 w-4" />
              Order via WhatsApp
            </a>

            <div className="flex items-center justify-between text-[11px] text-[#8C8374]">
              <span>No online payment gateway in this edition</span>
              <button type="button" onClick={clearCart} className="text-[#C8BEA9] hover:text-red-400 underline">
                Clear Bag
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
