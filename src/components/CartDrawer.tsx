import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, UtensilsCrossed, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { calculateTotals, formatINR } from '../utils/pricing';
import { VegBadge } from './VegBadge';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onProceedToCheckout,
}) => {
  const { cart, updateCartQuantity, updateCartNote, removeFromCart, clearCart } =
    useRestaurant();

  if (!isOpen) return null;

  const totals = calculateTotals(cart);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Your Cart">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1E1612]/60 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF5EE] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4D6C4] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E1612] text-[#F3B34C]">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold leading-none text-[#1E1612]">
                Your Order Basket
              </h2>
              <p className="mt-1 text-xs text-[#6A584C]">
                {cart.reduce((s, c) => s + c.quantity, 0)} item(s) • Aadi Restro, FC Road
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#6A584C] transition-colors hover:bg-[#F2E9DC] hover:text-[#1E1612]"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* In-Restaurant Notice */}
        {cart.length > 0 && (
          <div className="flex items-center gap-2 border-b border-[#E4D6C4] bg-[#F2E9DC]/80 px-5 py-3 text-xs font-semibold text-[#4A3B32]">
            <UtensilsCrossed className="h-3.5 w-3.5 text-[#C85A32]" />
            <span>In-Restaurant Order — Served fresh to your table or counter</span>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F2E9DC] text-[#C85A32]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-display mt-4 text-2xl font-bold text-[#1E1612]">
                Your basket is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#6A584C]">
                Add our charcoal-grilled Paneer Tikka Angara, Murgh Makhani, or Hyderabadi Dum Biryani to get started.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-full bg-[#1E1612] px-5 py-2.5 text-xs font-semibold text-[#FAF5EE] hover:bg-[#C85A32]"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item.menuItemId}
                  className="rounded-2xl border border-[#E4D6C4] bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-1">
                        <VegBadge isVeg={item.isVeg} size="sm" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-[#1E1612]">{item.name}</h3>
                        <p className="text-xs text-[#6A584C]">
                          {formatINR(item.price)} each
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.menuItemId)}
                      className="rounded-lg p-1 text-[#8A6D5B] hover:bg-[#F2E9DC] hover:text-[#B42318]"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Quantity + Line Subtotal */}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#E4D6C4] bg-[#FAF5EE] p-1">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.menuItemId, -1)}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#1E1612] hover:bg-[#C85A32] hover:text-white"
                        aria-label={`Decrease ${item.name}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-5 text-center text-xs font-bold text-[#1E1612]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.menuItemId, 1)}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1E1612] text-white hover:bg-[#C85A32]"
                        aria-label={`Increase ${item.name}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-[#1E1612]">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>

                  {/* Item Note */}
                  <input
                    type="text"
                    value={item.note}
                    onChange={(e) => updateCartNote(item.menuItemId, e.target.value)}
                    placeholder="Add cooking note (e.g., less spicy)..."
                    className="mt-3 w-full rounded-xl border border-[#E4D6C4] bg-[#FAF5EE] px-3 py-1.5 text-xs text-[#1E1612] placeholder-[#8A6D5B] outline-none focus:border-[#C85A32] focus:bg-white"
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-semibold text-[#8A6D5B] underline underline-offset-2 hover:text-[#B42318]"
              >
                Clear Basket
              </button>
            </div>
          )}
        </div>

        {/* Bill Breakdown Footer */}
        {cart.length > 0 && (
          <div className="border-t border-[#E4D6C4] bg-white px-5 py-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#5C4B40]">
                <span>Item Subtotal</span>
                <span>{formatINR(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5C4B40]">
                <span>GST (5%)</span>
                <span>{formatINR(totals.gst)}</span>
              </div>
              <div className="flex justify-between border-t border-[#EFE5D8] pt-2.5 text-base font-bold text-[#1E1612]">
                <span>Total Payable</span>
                <span>{formatINR(totals.total)}</span>
              </div>
              <p className="text-[11px] text-[#8A6D5B]">
                Dine-in table service &amp; counter pickup — no extra delivery charges.
              </p>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#C85A32] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#A64422]"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
