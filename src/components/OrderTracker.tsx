import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Copy,
  MessageSquareText,
  PackageCheck,
  Radio,
  Receipt,
  Search,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { Order, OrderStatus } from '../types';
import { formatINR, formatOrderTime } from '../utils/pricing';
import { VegBadge } from './VegBadge';

const STEP_INDEX: Record<Exclude<OrderStatus, 'Cancelled'>, number> = {
  'Order Placed': 0,
  Preparing: 1,
  Ready: 2,
  Served: 3,
};

function getStepsForOrder(order: Order) {
  const isTakeaway = order.fulfillmentMode === 'takeaway';
  return [
    {
      key: 'Order Placed',
      label: 'Order Placed',
      sub: 'Received at kitchen',
      icon: Receipt,
    },
    {
      key: 'Preparing',
      label: 'Preparing',
      sub: 'On the tandoor & kadhai',
      icon: ChefHat,
    },
    {
      key: 'Ready',
      label: 'Ready',
      sub: isTakeaway ? 'Ready for counter pickup' : 'Plated & coming to table',
      icon: PackageCheck,
    },
    {
      key: 'Served',
      label: isTakeaway ? 'Picked Up' : 'Served',
      sub: 'Enjoy your meal at Aadi Restro!',
      icon: CheckCircle2,
    },
  ];
}

export const OrderTracker: React.FC = () => {
  const { orders, smsLogs, activeTrackedOrderId, setActiveTrackedOrderId } = useRestaurant();
  const [searchId, setSearchId] = useState(activeTrackedOrderId);
  const [notFoundId, setNotFoundId] = useState('');
  const [copiedSmsId, setCopiedSmsId] = useState<string | null>(null);

  useEffect(() => {
    if (activeTrackedOrderId) {
      setSearchId(activeTrackedOrderId);
      setNotFoundId('');
    }
  }, [activeTrackedOrderId]);

  const trackedOrder = orders.find(
    (o) => o.id.toLowerCase() === activeTrackedOrderId.trim().toLowerCase()
  );

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchId.trim().toUpperCase();
    if (!trimmed) return;
    const match = orders.find((o) => o.id.toUpperCase() === trimmed);
    if (match) {
      setActiveTrackedOrderId(match.id);
      setNotFoundId('');
    } else {
      setNotFoundId(trimmed);
    }
  };

  const recentOrders = orders.slice(0, 5);

  return (
    <section
      id="track-order"
      className="border-t border-[#E4D6C4] bg-[#F2E9DC]/65 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C85A32]">
              Live Kitchen Updates
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-[#1E1612] sm:text-4xl">
              Track Your Order
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#6A584C]">
              Enter your Aadi Restro Order ID or pick a recent order below. Changes made in the Owner Dashboard update here instantaneously.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#D5C3AE] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E7A3E]">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            Live Sync Enabled
          </div>
        </div>

        {/* Search & Recent Orders Bar */}
        <div className="mt-8 rounded-3xl border border-[#E4D6C4] bg-white p-5 shadow-xs">
          <form
            onSubmit={handleTrackSubmit}
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A6D5B]" />
              <input
                type="text"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="Enter Order ID (e.g., AADI-1042)"
                className="w-full rounded-xl border border-[#E4D6C4] bg-[#FAF5EE] py-3 pl-10 pr-4 text-sm font-semibold uppercase tracking-wide text-[#1E1612] placeholder:normal-case placeholder:font-normal placeholder-[#8A6D5B] outline-none focus:border-[#C85A32] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#1E1612] px-6 py-3 text-sm font-semibold text-[#FAF5EE] transition-colors hover:bg-[#C85A32]"
            >
              Track Order
            </button>
          </form>

          {notFoundId && (
            <p className="mt-3 text-xs font-semibold text-[#B42318]">
              No order found with ID &ldquo;{notFoundId}&rdquo;. Try one of the recent orders below.
            </p>
          )}

          {recentOrders.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#6A584C]">Recent Orders:</span>
              {recentOrders.map((o) => {
                const isSelected = trackedOrder?.id === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      setActiveTrackedOrderId(o.id);
                      setSearchId(o.id);
                      setNotFoundId('');
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                      isSelected
                        ? 'border-[#C85A32] bg-[#C85A32] text-white'
                        : 'border-[#E4D6C4] bg-[#FAF5EE] text-[#3B2E26] hover:border-[#C85A32]/50'
                    }`}
                  >
                    <span>{o.id}</span>
                    <span
                      className={`text-[10px] ${
                        isSelected ? 'text-white/85' : 'text-[#8A6D5B]'
                      }`}
                    >
                      ({o.status})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Active Order Details Card */}
        {trackedOrder && (
          <div className="mt-6 overflow-hidden rounded-3xl border border-[#E4D6C4] bg-white shadow-sm">
            {/* Order Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4D6C4] bg-[#1E1612] px-6 py-5 text-[#FAF5EE]">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-display text-2xl font-bold tracking-wide text-[#F3B34C]">
                    {trackedOrder.id}
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-xs font-semibold capitalize text-[#FAF5EE]">
                    {trackedOrder.fulfillmentMode}
                  </span>
                  <span className="text-xs text-[#D7C6B5]">
                    Placed at {formatOrderTime(trackedOrder.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#E4D6C4]">
                  {trackedOrder.customerName} • {trackedOrder.destinationInfo}
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/8 px-4 py-2.5">
                <Clock className="h-4 w-4 text-[#F3B34C]" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#D7C6B5]">
                    {trackedOrder.status === 'Served'
                      ? 'Completed'
                      : trackedOrder.status === 'Cancelled'
                        ? 'Order Cancelled'
                        : 'Est. Prep Time'}
                  </p>
                  <p className="text-sm font-bold text-white">
                    {trackedOrder.status === 'Served'
                      ? trackedOrder.fulfillmentMode === 'takeaway'
                        ? 'Picked Up'
                        : 'Served at Table'
                      : trackedOrder.status === 'Cancelled'
                        ? 'Cancelled by Kitchen'
                        : `~${trackedOrder.estimatedMinutes} mins`}
                  </p>
                </div>
              </div>
            </div>

            {/* Visual Stepper */}
            <div className="border-b border-[#E4D6C4] bg-[#FAF5EE]/60 px-6 py-7">
              {trackedOrder.status === 'Cancelled' ? (
                <div className="flex items-center gap-3 rounded-2xl border border-[#B42318]/30 bg-[#B42318]/10 p-4 text-[#B42318]">
                  <XCircle className="h-6 w-6 shrink-0" />
                  <div>
                    <p className="text-sm font-bold">This order has been cancelled.</p>
                    <p className="text-xs">
                      {trackedOrder.paymentStatus === 'Refunded'
                        ? 'Any digital payment has been marked for instant refund.'
                        : 'No payment will be collected.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-4">
                  {(() => {
                    const currentIdx = STEP_INDEX[trackedOrder.status];
                    return getStepsForOrder(trackedOrder).map((step, index) => {
                      const isCompleted = index < currentIdx;
                      const isCurrent = index === currentIdx;
                      const Icon = step.icon;

                    return (
                      <div key={step.key} className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:text-center">
                        {/* Connector line on desktop */}
                        {index < 3 && (
                          <div
                            aria-hidden="true"
                            className={`hidden sm:block sm:absolute sm:left-[calc(50%+24px)] sm:top-6 sm:h-0.5 sm:w-[calc(100%-48px)] ${
                              index < currentIdx ? 'bg-[#C85A32]' : 'bg-[#DFD0BE]'
                            }`}
                          />
                        )}

                        <div
                          className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 transition-all ${
                            isCurrent
                              ? 'border-[#C85A32] bg-[#C85A32] text-white shadow-md shadow-[#C85A32]/25'
                              : isCompleted
                                ? 'border-[#1E7A3E] bg-[#1E7A3E] text-white'
                                : 'border-[#DFD0BE] bg-white text-[#9B8574]'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>

                        <div>
                          <p
                            className={`text-sm font-bold ${
                              isCurrent
                                ? 'text-[#C85A32]'
                                : isCompleted
                                  ? 'text-[#1E1612]'
                                  : 'text-[#8A6D5B]'
                            }`}
                          >
                            {step.label}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6A584C]">{step.sub}</p>
                        </div>
                      </div>
                      );
                    });
                  })()}
                </div>
              )}
            </div>

            {/* Ordered Items & Payment Breakdown */}
            <div className="grid gap-6 p-6 md:grid-cols-12">
              <div className="md:col-span-7">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                  Ordered Items
                </h3>
                <div className="mt-3 divide-y divide-[#F2E9DC] rounded-2xl border border-[#E4D6C4] bg-[#FAF5EE]/50 px-4">
                  {trackedOrder.items.map((item) => (
                    <div
                      key={item.menuItemId}
                      className="flex items-start justify-between gap-3 py-3 text-sm"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="mt-1">
                          <VegBadge isVeg={item.isVeg} size="sm" />
                        </span>
                        <div>
                          <p className="font-semibold text-[#1E1612]">
                            {item.quantity} × {item.name}
                          </p>
                          {item.note && (
                            <p className="text-xs italic text-[#8A6D5B]">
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
              </div>

              <div className="md:col-span-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                  Payment &amp; Bill Summary
                </h3>
                <div className="mt-3 rounded-2xl border border-[#E4D6C4] bg-[#FAF5EE]/50 p-4 text-sm">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E4D6C4]">
                    <div>
                      <p className="text-xs font-semibold text-[#1E1612]">
                        {trackedOrder.paymentMethod}
                      </p>
                      {trackedOrder.paymentDetail && (
                        <p className="text-[11px] text-[#6A584C]">
                          {trackedOrder.paymentDetail}
                        </p>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        trackedOrder.paymentStatus === 'Paid'
                          ? 'bg-[#1E7A3E]/15 text-[#1E7A3E]'
                          : trackedOrder.paymentStatus === 'Refunded'
                            ? 'bg-[#B42318]/15 text-[#B42318]'
                            : 'bg-[#D9822B]/20 text-[#9C5712]'
                      }`}
                    >
                      {trackedOrder.paymentStatus}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-[#5C4B40]">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>{formatINR(trackedOrder.totals.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GST (5%)</span>
                      <span>{formatINR(trackedOrder.totals.gst)}</span>
                    </div>
                    <div className="flex justify-between border-t border-[#E4D6C4] pt-2 text-sm font-bold text-[#1E1612]">
                      <span>Total Paid / Due</span>
                      <span>{formatINR(trackedOrder.totals.total)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Mobile SMS Confirmation & Updates */}
            {(() => {
              const orderSms = smsLogs.filter((s) => s.orderId === trackedOrder.id);
              if (orderSms.length === 0) return null;

              return (
                <div className="border-t border-[#E4D6C4] bg-[#FAF5EE]/70 px-6 py-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1E1612] text-[#F3B34C]">
                        <MessageSquareText className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E1612]">
                          Mobile SMS Confirmation (+91 {trackedOrder.customerPhone})
                        </h3>
                        <p className="text-[11px] text-[#6A584C]">
                          Simulated SMS preview — connect backend SMS gateway (MSG91 / Twilio + DLT) for automated carrier delivery.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {orderSms.map((sms) => (
                      <div
                        key={sms.id}
                        className="rounded-2xl border border-[#E4D6C4] bg-white p-3.5 shadow-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-[#1E7A3E]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#1E7A3E]">
                              {sms.type}
                            </span>
                            <span className="text-[11px] text-[#8A6D5B]">
                              Sent at {formatOrderTime(sms.sentAt)} to +91 {sms.phone}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(sms.message);
                                setCopiedSmsId(sms.id);
                                setTimeout(() => setCopiedSmsId(null), 2000);
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-[#E4D6C4] px-2.5 py-1 text-[11px] font-semibold text-[#4A3B32] hover:border-[#1E1612]"
                            >
                              {copiedSmsId === sms.id ? (
                                <>
                                  <Check className="h-3 w-3 text-[#1E7A3E]" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  Copy SMS
                                </>
                              )}
                            </button>
                            <a
                              href={`sms:+91${sms.phone}?body=${encodeURIComponent(sms.message)}`}
                              className="inline-flex items-center gap-1 rounded-full bg-[#1E1612] px-2.5 py-1 text-[11px] font-semibold text-[#FAF5EE] hover:bg-[#C85A32]"
                            >
                              <Smartphone className="h-3 w-3" />
                              Open SMS App
                            </a>
                          </div>
                        </div>

                        <p className="mt-2 rounded-xl bg-[#F2E9DC]/70 px-3 py-2 font-mono text-xs leading-relaxed text-[#1E1612]">
                          {sms.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </section>
  );
};
