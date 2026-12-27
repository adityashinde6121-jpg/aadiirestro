import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  ShoppingBag,
  Smartphone,
  Store,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { FulfillmentMode, Order, PaymentMethod } from '../types';
import { calculateTotals, formatINR } from '../utils/pricing';
import { VegBadge } from './VegBadge';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderPlaced: (order: Order) => void;
}

const PAYMENT_OPTIONS: Array<{
  method: PaymentMethod;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    method: 'UPI (GPay / PhonePe / Paytm)',
    subtitle: 'Instant simulated UPI approval',
    icon: Smartphone,
  },
  {
    method: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, RuPay',
    icon: CreditCard,
  },
  {
    method: 'Pay at Counter',
    subtitle: 'Settle at our FC Road billing desk',
    icon: Store,
  },
];

const QUICK_TABLES = ['Table 1', 'Table 2', 'Table 3', 'Table 4', 'Table 5', 'Table 6', 'Terrace 1', 'Terrace 2'];

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onOrderPlaced,
}) => {
  const { cart, placeOrder } = useRestaurant();

  const [fulfillmentMode, setFulfillmentMode] = useState<FulfillmentMode>('dine-in');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [destinationInfo, setDestinationInfo] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    'UPI (GPay / PhonePe / Paytm)'
  );
  const [upiApp, setUpiApp] = useState<'GPay' | 'PhonePe' | 'Paytm'>('GPay');
  const [upiHandle, setUpiHandle] = useState('');
  const [cardLastFour, setCardLastFour] = useState('4242');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const totals = calculateTotals(cart);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!customerName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    const digits = customerPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    if (fulfillmentMode === 'dine-in' && !destinationInfo.trim()) {
      setError('Please select or enter your Dine-in Table Number (e.g., Table 4).');
      return;
    }

    let paymentDetail: string | undefined;
    if (paymentMethod === 'UPI (GPay / PhonePe / Paytm)') {
      paymentDetail = upiHandle.trim() ? `${upiApp} • ${upiHandle.trim()}` : upiApp;
    } else if (paymentMethod === 'Credit / Debit Card') {
      const cleanLast4 = cardLastFour.replace(/\D/g, '').slice(-4) || '4242';
      paymentDetail = `Card ending •••• ${cleanLast4}`;
    } else {
      paymentDetail = 'FC Road Counter';
    }

    const resolvedDestination =
      fulfillmentMode === 'takeaway' && !destinationInfo.trim()
        ? 'Self Pickup — FC Road Counter'
        : destinationInfo.trim();

    const newOrder = placeOrder({
      customerName,
      customerPhone: digits.slice(-10),
      fulfillmentMode,
      destinationInfo: resolvedDestination,
      paymentMethod,
      paymentDetail,
    });

    setCustomerName('');
    setCustomerPhone('');
    setDestinationInfo('');
    setUpiHandle('');
    onOrderPlaced(newOrder);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
    >
      <div
        className="fixed inset-0 bg-[#1E1612]/65 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E4D6C4] bg-[#FAF5EE] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E4D6C4] bg-white px-6 py-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1E1612] sm:text-3xl">
              Complete Your Order
            </h2>
            <p className="text-xs text-[#6A584C]">
              Aadi Restro • FC Road, Pune
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#6A584C] hover:bg-[#F2E9DC] hover:text-[#1E1612]"
            aria-label="Close checkout"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-6 p-6 lg:grid-cols-12">
          {/* Left Form */}
          <div className="space-y-6 lg:col-span-7">
            {/* Fulfillment Mode */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                1. Order at Restaurant
              </label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {(
                  [
                    { id: 'dine-in', label: 'Dine-in (At Table)', icon: UtensilsCrossed },
                    { id: 'takeaway', label: 'Takeaway (Counter Pickup)', icon: ShoppingBag },
                  ] as const
                ).map((mode) => {
                  const Icon = mode.icon;
                  const active = fulfillmentMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        setFulfillmentMode(mode.id);
                        setDestinationInfo('');
                      }}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl border px-3 py-3 text-xs font-semibold transition-all ${
                        active
                          ? 'border-[#C85A32] bg-[#C85A32] text-white shadow-sm'
                          : 'border-[#E4D6C4] bg-white text-[#4A3B32] hover:border-[#C85A32]/50'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Customer Details */}
            <div className="space-y-3.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                2. Customer Details
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#3B2E26]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Aarav Patwardhan"
                    className="w-full rounded-xl border border-[#E4D6C4] bg-white px-3.5 py-2.5 text-sm text-[#1E1612] outline-none focus:border-[#C85A32]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#3B2E26]">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g., 9823011223"
                    className="w-full rounded-xl border border-[#E4D6C4] bg-white px-3.5 py-2.5 text-sm text-[#1E1612] outline-none focus:border-[#C85A32]"
                  />
                </div>
              </div>

              {fulfillmentMode === 'dine-in' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#3B2E26]">
                    Select or Enter Table Number *
                  </label>
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {QUICK_TABLES.map((table) => (
                      <button
                        key={table}
                        type="button"
                        onClick={() => setDestinationInfo(table)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                          destinationInfo === table
                            ? 'border-[#C85A32] bg-[#C85A32] text-white'
                            : 'border-[#E4D6C4] bg-white text-[#4A3B32] hover:border-[#C85A32]/50'
                        }`}
                      >
                        {table}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    required
                    value={destinationInfo}
                    onChange={(e) => setDestinationInfo(e.target.value)}
                    placeholder="e.g., Table 4 or Terrace 1"
                    className="w-full rounded-xl border border-[#E4D6C4] bg-white px-3.5 py-2.5 text-sm text-[#1E1612] outline-none focus:border-[#C85A32]"
                  />
                </div>
              )}

              {fulfillmentMode === 'takeaway' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#3B2E26]">
                    Pickup Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={destinationInfo}
                    onChange={(e) => setDestinationInfo(e.target.value)}
                    placeholder="e.g., Will pick up in 20 mins"
                    className="w-full rounded-xl border border-[#E4D6C4] bg-white px-3.5 py-2.5 text-sm text-[#1E1612] outline-none focus:border-[#C85A32]"
                  />
                </div>
              )}
            </div>

            {/* Simulated Payment Methods */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                3. Payment Option (Simulated)
              </label>

              <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                {PAYMENT_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const active = paymentMethod === option.method;
                  return (
                    <button
                      key={option.method}
                      type="button"
                      onClick={() => setPaymentMethod(option.method)}
                      className={`flex items-start gap-2.5 rounded-2xl border p-3 text-left transition-all ${
                        active
                          ? 'border-[#C85A32] bg-[#C85A32]/10 ring-1 ring-[#C85A32]'
                          : 'border-[#E4D6C4] bg-white hover:border-[#C85A32]/40'
                      }`}
                    >
                      <Icon
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          active ? 'text-[#C85A32]' : 'text-[#6A584C]'
                        }`}
                      />
                      <div>
                        <p className="text-xs font-bold text-[#1E1612]">
                          {option.method}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6A584C]">
                          {option.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === 'UPI (GPay / PhonePe / Paytm)' && (
                <div className="mt-3 rounded-2xl border border-[#E4D6C4] bg-white p-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {(['GPay', 'PhonePe', 'Paytm'] as const).map((app) => (
                      <button
                        key={app}
                        type="button"
                        onClick={() => setUpiApp(app)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          upiApp === app
                            ? 'bg-[#1E1612] text-[#FAF5EE]'
                            : 'bg-[#F2E9DC] text-[#4A3B32]'
                        }`}
                      >
                        {app}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={upiHandle}
                    onChange={(e) => setUpiHandle(e.target.value)}
                    placeholder="Optional UPI ID (e.g., name@okaxis)"
                    className="mt-2.5 w-full rounded-xl border border-[#E4D6C4] bg-[#FAF5EE] px-3 py-2 text-xs text-[#1E1612] outline-none focus:border-[#C85A32]"
                  />
                  <p className="mt-2 text-[11px] text-[#6A584C]">
                    Simulated UPI checkout — in production, payments settle via payment gateway to the merchant account (IFSC: IPOS0000001).
                  </p>
                </div>
              )}

              {paymentMethod === 'Credit / Debit Card' && (
                <div className="mt-3 grid grid-cols-3 gap-2.5 rounded-2xl border border-[#E4D6C4] bg-white p-3.5">
                  <div className="col-span-3 sm:col-span-1">
                    <label className="block text-[11px] font-semibold text-[#6A584C]">
                      Last 4 Digits (Demo)
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      value={cardLastFour}
                      onChange={(e) => setCardLastFour(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#E4D6C4] bg-[#FAF5EE] px-2.5 py-1.5 text-xs text-[#1E1612]"
                    />
                  </div>
                  <div className="col-span-3 flex items-end text-[11px] text-[#6A584C] sm:col-span-2">
                    Simulated card authorization — no real card charge occurs. Production gateway settles to IFSC: IPOS0000001.
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-[#B42318]/30 bg-[#B42318]/10 px-4 py-2.5 text-xs font-semibold text-[#B42318]">
                {error}
              </div>
            )}
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E4D6C4] bg-white p-5 shadow-xs">
              <h3 className="font-display text-xl font-bold text-[#1E1612]">
                Order Summary
              </h3>

              <div className="mt-3 max-h-56 space-y-2.5 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.menuItemId}
                    className="flex items-start justify-between gap-2 border-b border-[#F2E9DC] pb-2 text-xs"
                  >
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5">
                        <VegBadge isVeg={item.isVeg} size="sm" />
                      </span>
                      <div>
                        <p className="font-semibold text-[#1E1612]">
                          {item.quantity} × {item.name}
                        </p>
                        {item.note && (
                          <p className="text-[11px] italic text-[#8A6D5B]">
                            Note: {item.note}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="font-semibold text-[#1E1612]">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#5C4B40]">
                  <span>Subtotal</span>
                  <span>{formatINR(totals.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#5C4B40]">
                  <span>5% GST</span>
                  <span>{formatINR(totals.gst)}</span>
                </div>
                <div className="flex justify-between border-t border-[#E4D6C4] pt-2.5 text-base font-bold text-[#1E1612]">
                  <span>Total Payable</span>
                  <span>{formatINR(totals.total)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={cart.length === 0}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#C85A32] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#A64422] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                Place Order • {formatINR(totals.total)}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
