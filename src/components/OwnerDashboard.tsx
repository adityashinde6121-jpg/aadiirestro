import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  EyeOff,
  IndianRupee,
  Landmark,
  LogOut,
  MessageSquareText,
  Search,
  ShieldAlert,
  Utensils,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { OrderStatus } from '../types';
import { formatINR, formatOrderTime } from '../utils/pricing';
import { VegBadge } from './VegBadge';

interface OwnerDashboardProps {
  onBackToStorefront: () => void;
  onTrackSpecificOrder: (orderId: string) => void;
}

const ALL_STATUSES: OrderStatus[] = [
  'Order Placed',
  'Preparing',
  'Ready',
  'Served',
  'Cancelled',
];

const STATUS_BADGE_STYLE: Record<OrderStatus, string> = {
  'Order Placed': 'bg-[#D9822B]/15 text-[#9C5712] border-[#D9822B]/35',
  Preparing: 'bg-[#C85A32]/15 text-[#A64422] border-[#C85A32]/35',
  Ready: 'bg-[#1D4ED8]/10 text-[#1E40AF] border-[#1D4ED8]/25',
  Served: 'bg-[#1E7A3E]/15 text-[#1E7A3E] border-[#1E7A3E]/30',
  Cancelled: 'bg-[#B42318]/12 text-[#B42318] border-[#B42318]/30',
};

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  onBackToStorefront,
  onTrackSpecificOrder,
}) => {
  const {
    orders,
    menuItems,
    smsLogs,
    settlementAccount,
    updateOrderStatus,
    toggleMenuAvailability,
    updateSettlementAccount,
    logoutOwner,
  } = useRestaurant();

  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'payouts'>('orders');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [showFullAccount, setShowFullAccount] = useState(false);
  const [isEditingAccount, setIsEditingAccount] = useState(false);
  const [holderInput, setHolderInput] = useState(settlementAccount.accountHolderName);
  const [accountNumInput, setAccountNumInput] = useState(settlementAccount.accountNumber);
  const [ifscInput, setIfscInput] = useState(settlementAccount.ifscCode);
  const [payoutSavedNotice, setPayoutSavedNotice] = useState(false);

  const payoutStats = useMemo(() => {
    const settledOnline = orders
      .filter((o) => o.status !== 'Cancelled' && o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + o.totals.total, 0);
    const pendingCollection = orders
      .filter(
        (o) =>
          o.status !== 'Cancelled' &&
          o.paymentStatus === 'Pending at Counter'
      )
      .reduce((sum, o) => sum + o.totals.total, 0);
    return { settledOnline, pendingCollection };
  }, [orders]);

  const maskedAccount =
    settlementAccount.accountNumber.length > 4
      ? `${'•'.repeat(settlementAccount.accountNumber.length - 4)}${settlementAccount.accountNumber.slice(-4)}`
      : settlementAccount.accountNumber;

  const handleSaveSettlement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountNumInput.trim() || !ifscInput.trim()) return;
    updateSettlementAccount({
      accountHolderName: holderInput,
      accountNumber: accountNumInput,
      ifscCode: ifscInput,
      ownerEmail: settlementAccount.ownerEmail,
    });
    setIsEditingAccount(false);
    setPayoutSavedNotice(true);
    setTimeout(() => setPayoutSavedNotice(false), 3000);
  };

  const kpis = useMemo(() => {
    const totalOrders = orders.length;
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totals.total, 0);
    const pendingOrders = orders.filter(
      (o) =>
        o.status === 'Order Placed' ||
        o.status === 'Preparing' ||
        o.status === 'Ready'
    ).length;
    const completedOrders = orders.filter((o) => o.status === 'Served').length;

    return { totalOrders, revenue, pendingOrders, completedOrders };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q)
      );
    });
  }, [orders, statusFilter, orderSearch]);

  const inStockCount = menuItems.filter((m) => m.available).length;

  return (
    <main className="min-h-[82vh] bg-[#FAF5EE] py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E4D6C4] bg-[#1E1612] p-6 text-[#FAF5EE] sm:flex-row sm:items-center">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F3B34C]">
              Owner Management Console
            </span>
            <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">
              Aadi Restro — Live Operations
            </h1>
            <p className="mt-1 text-xs text-[#D7C6B5]">
              Updating an order status immediately reflects in the customer Track Order view.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Storefront
            </button>
            <button
              type="button"
              onClick={() => {
                logoutOwner();
                onBackToStorefront();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C85A32] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A64422]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E4D6C4] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                Total Orders Today
              </span>
              <ClipboardList className="h-4 w-4 text-[#C85A32]" />
            </div>
            <p className="font-display mt-2 text-4xl font-bold text-[#1E1612]">
              {kpis.totalOrders}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4D6C4] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                Revenue
              </span>
              <IndianRupee className="h-4 w-4 text-[#1E7A3E]" />
            </div>
            <p className="font-display mt-2 text-4xl font-bold text-[#1E1612]">
              {formatINR(kpis.revenue)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4D6C4] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                Pending Orders
              </span>
              <Clock className="h-4 w-4 text-[#D9822B]" />
            </div>
            <p className="font-display mt-2 text-4xl font-bold text-[#C85A32]">
              {kpis.pendingOrders}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4D6C4] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                Completed Orders
              </span>
              <CheckCircle2 className="h-4 w-4 text-[#1E7A3E]" />
            </div>
            <p className="font-display mt-2 text-4xl font-bold text-[#1E7A3E]">
              {kpis.completedOrders}
            </p>
          </div>
        </div>

        {/* Section Switcher Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E4D6C4] pb-4">
          <div className="inline-flex rounded-xl border border-[#E4D6C4] bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                activeTab === 'orders'
                  ? 'bg-[#1E1612] text-[#FAF5EE]'
                  : 'text-[#4A3B32] hover:text-[#1E1612]'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              Orders Queue ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                activeTab === 'menu'
                  ? 'bg-[#1E1612] text-[#FAF5EE]'
                  : 'text-[#4A3B32] hover:text-[#1E1612]'
              }`}
            >
              <Utensils className="h-4 w-4" />
              Menu Availability ({inStockCount}/{menuItems.length} In Stock)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('payouts')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                activeTab === 'payouts'
                  ? 'bg-[#1E1612] text-[#FAF5EE]'
                  : 'text-[#4A3B32] hover:text-[#1E1612]'
              }`}
            >
              <Landmark className="h-4 w-4" />
              Settlement Account
            </button>
          </div>
        </div>

        {activeTab === 'orders' ? (
          <div className="mt-6 space-y-5">
            {/* Filters */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#E4D6C4] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A6D5B]" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search by Order ID, customer name, or phone..."
                  className="w-full rounded-xl border border-[#E4D6C4] bg-[#FAF5EE] py-2 pl-9 pr-4 text-sm text-[#1E1612] outline-none focus:border-[#C85A32]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['All', ...ALL_STATUSES] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                      statusFilter === status
                        ? 'border-[#C85A32] bg-[#C85A32] text-white'
                        : 'border-[#E4D6C4] bg-[#FAF5EE] text-[#4A3B32] hover:border-[#C85A32]/50'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#D5C3AE] bg-white p-10 text-center">
                <p className="font-display text-2xl font-bold text-[#1E1612]">
                  No matching orders
                </p>
                <p className="mt-1 text-sm text-[#6A584C]">
                  Adjust your filter or search query to inspect other orders.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-3xl border border-[#E4D6C4] bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
                  >
                    <div className="flex flex-col justify-between gap-4 border-b border-[#EFE5D8] pb-4 lg:flex-row lg:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-display text-2xl font-bold text-[#1E1612]">
                            {order.id}
                          </span>
                          <span
                            className={`rounded-full border px-3 py-0.5 text-xs font-bold ${STATUS_BADGE_STYLE[order.status]}`}
                          >
                            {order.status}
                          </span>
                          <span className="rounded-full bg-[#F2E9DC] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#4A3B32]">
                            {order.fulfillmentMode}
                          </span>
                          <span className="text-xs text-[#8A6D5B]">
                            {formatOrderTime(order.createdAt)}
                          </span>
                        </div>

                        <p className="mt-1.5 text-sm font-semibold text-[#1E1612]">
                          {order.customerName}{' '}
                          <span className="font-normal text-[#6A584C]">
                            • +91 {order.customerPhone}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-[#6A584C]">
                          {order.destinationInfo}
                        </p>
                      </div>

                      {/* Status Selector & Quick Customer View Link */}
                      <div className="flex flex-wrap items-center gap-3">
                        <div>
                          <label
                            htmlFor={`status-${order.id}`}
                            className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6A584C]"
                          >
                            Update Status
                          </label>
                          <select
                            id={`status-${order.id}`}
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            className="rounded-xl border border-[#D5C3AE] bg-[#FAF5EE] px-3 py-2 text-xs font-bold text-[#1E1612] outline-none focus:border-[#C85A32]"
                          >
                            {ALL_STATUSES.map((statusOption) => (
                              <option key={statusOption} value={statusOption}>
                                {statusOption}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={() => onTrackSpecificOrder(order.id)}
                          className="mt-4 rounded-xl border border-[#E4D6C4] px-3.5 py-2 text-xs font-semibold text-[#4A3B32] hover:border-[#1E1612] hover:bg-[#1E1612] hover:text-white"
                        >
                          Preview Tracker
                        </button>
                      </div>
                    </div>

                    {/* Items & Payment */}
                    <div className="mt-4 grid gap-4 md:grid-cols-12">
                      <div className="md:col-span-8">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#6A584C]">
                          Itemized List
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {order.items.map((item) => (
                            <div
                              key={item.menuItemId}
                              className="inline-flex items-center gap-2 rounded-xl border border-[#E4D6C4] bg-[#FAF5EE] px-3 py-1.5 text-xs"
                            >
                              <VegBadge isVeg={item.isVeg} size="sm" />
                              <span className="font-semibold text-[#1E1612]">
                                {item.quantity} × {item.name}
                              </span>
                              {item.note && (
                                <span className="italic text-[#C85A32]">
                                  ({item.note})
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col justify-end text-left md:col-span-4 md:text-right">
                        <p className="text-xs font-semibold text-[#6A584C]">
                          {order.paymentMethod} •{' '}
                          <span className="text-[#1E1612]">{order.paymentStatus}</span>
                        </p>
                        <p className="font-display mt-1 text-2xl font-bold text-[#1E1612]">
                          {formatINR(order.totals.total)}
                        </p>
                      </div>
                    </div>

                    {(() => {
                      const latestSms = smsLogs.find((s) => s.orderId === order.id);
                      if (!latestSms) return null;
                      return (
                        <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#EFE5D8] bg-[#FAF5EE]/75 px-3 py-2 text-[11px] text-[#5C4B40]">
                          <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E7A3E]" />
                          <div className="min-w-0">
                            <span className="font-bold text-[#1E7A3E]">
                              Simulated SMS ({latestSms.type}) → +91 {latestSms.phone}:{' '}
                            </span>
                            <span className="font-mono text-[#3B2E26]">
                              {latestSms.message}
                            </span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'menu' ? (
          /* Menu Availability Management */
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#E4D6C4] bg-white p-4 shadow-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <VegBadge isVeg={item.isVeg} size="sm" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6A584C]">
                      {item.category}
                    </span>
                    <span className="text-xs font-bold text-[#C85A32]">
                      {formatINR(item.price)}
                    </span>
                  </div>
                  <h3 className="font-display mt-1 truncate text-xl font-bold text-[#1E1612]">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#6A584C]">Prep time: {item.prepTime}</p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleMenuAvailability(item.id)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-all ${
                    item.available
                      ? 'border-[#1E7A3E]/30 bg-[#1E7A3E]/12 text-[#1E7A3E] hover:bg-[#1E7A3E] hover:text-white'
                      : 'border-[#B42318]/30 bg-[#B42318]/12 text-[#B42318] hover:bg-[#B42318] hover:text-white'
                  }`}
                >
                  {item.available ? 'In Stock' : 'Sold Out'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          /* Settlement & Payout Account Management */
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="rounded-3xl border border-[#E4D6C4] bg-white p-6 shadow-xs lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFE5D8] pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1E1612] text-[#F3B34C]">
                    <Landmark className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#1E1612]">
                      Owner Settlement Bank Account
                    </h2>
                    <p className="text-xs text-[#6A584C]">
                      Owner profile: {settlementAccount.ownerEmail} • +91 9359676886
                    </p>
                  </div>
                </div>

                {!isEditingAccount && (
                  <button
                    type="button"
                    onClick={() => {
                      setHolderInput(settlementAccount.accountHolderName);
                      setAccountNumInput(settlementAccount.accountNumber);
                      setIfscInput(settlementAccount.ifscCode);
                      setIsEditingAccount(true);
                    }}
                    className="rounded-full border border-[#D5C3AE] px-4 py-1.5 text-xs font-semibold text-[#1E1612] hover:border-[#C85A32] hover:text-[#C85A32]"
                  >
                    Edit Details
                  </button>
                )}
              </div>

              {isEditingAccount ? (
                <form onSubmit={handleSaveSettlement} className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#3B2E26]">
                      Account Holder Name
                    </label>
                    <input
                      type="text"
                      required
                      value={holderInput}
                      onChange={(e) => setHolderInput(e.target.value)}
                      className="w-full rounded-xl border border-[#E4D6C4] bg-[#FAF5EE] px-3.5 py-2.5 text-sm text-[#1E1612] outline-none focus:border-[#C85A32]"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#3B2E26]">
                        Account Number
                      </label>
                      <input
                        type="text"
                        required
                        value={accountNumInput}
                        onChange={(e) => setAccountNumInput(e.target.value)}
                        className="w-full rounded-xl border border-[#E4D6C4] bg-[#FAF5EE] px-3.5 py-2.5 font-mono text-sm text-[#1E1612] outline-none focus:border-[#C85A32]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#3B2E26]">
                        IFSC Code
                      </label>
                      <input
                        type="text"
                        required
                        value={ifscInput}
                        onChange={(e) => setIfscInput(e.target.value.toUpperCase())}
                        className="w-full rounded-xl border border-[#E4D6C4] bg-[#FAF5EE] px-3.5 py-2.5 font-mono text-sm uppercase text-[#1E1612] outline-none focus:border-[#C85A32]"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="rounded-full bg-[#C85A32] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A64422]"
                    >
                      Save Account
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingAccount(false)}
                      className="rounded-full border border-[#D5C3AE] px-4 py-2 text-xs font-semibold text-[#4A3B32]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#E4D6C4] bg-[#FAF5EE]/70 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6A584C]">
                      Account Holder
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#1E1612]">
                      {settlementAccount.accountHolderName}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E4D6C4] bg-[#FAF5EE]/70 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6A584C]">
                      IFSC Code
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-[#1E1612]">
                      {settlementAccount.ifscCode}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E4D6C4] bg-[#FAF5EE]/70 p-4 sm:col-span-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#6A584C]">
                          Bank Account Number
                        </p>
                        <p className="mt-1 font-mono text-base font-bold tracking-wider text-[#1E1612]">
                          {showFullAccount ? settlementAccount.accountNumber : maskedAccount}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowFullAccount((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#D5C3AE] bg-white px-3 py-1.5 text-xs font-semibold text-[#3B2E26] hover:border-[#1E1612]"
                      >
                        {showFullAccount ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            Hide
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            Reveal
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {payoutSavedNotice && (
                <p className="mt-3 text-xs font-semibold text-[#1E7A3E]">
                  Settlement bank details updated locally.
                </p>
              )}

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#D9822B]/40 bg-[#D9822B]/10 p-4 text-xs text-[#4A3B32]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#C85A32]" />
                <div>
                  <p className="font-bold text-[#9C5712]">
                    Frontend Simulation Mode — No Real Bank Transfers Yet
                  </p>
                  <p className="mt-1 leading-relaxed">
                    Browser-only apps cannot collect or deposit real money into a bank account. To receive live INR settlements into account{' '}
                    <span className="font-mono font-semibold">{settlementAccount.accountNumber}</span> (IFSC{' '}
                    <span className="font-mono font-semibold">{settlementAccount.ifscCode}</span>), integrate a backend server with an RBI-licensed payment gateway (such as Razorpay, Cashfree, or PhonePe PG) and link this bank account in your merchant KYC.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-3xl border border-[#E4D6C4] bg-white p-6 shadow-xs">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                  Simulated Online Paid Orders
                </p>
                <p className="font-display mt-2 text-4xl font-bold text-[#1E7A3E]">
                  {formatINR(payoutStats.settledOnline)}
                </p>
                <p className="mt-1 text-xs text-[#6A584C]">
                  Total from orders marked Paid (UPI, Card, and settled table/counter orders).
                </p>
              </div>

              <div className="rounded-3xl border border-[#E4D6C4] bg-white p-6 shadow-xs">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                  Pending Collection (At Counter)
                </p>
                <p className="font-display mt-2 text-4xl font-bold text-[#C85A32]">
                  {formatINR(payoutStats.pendingCollection)}
                </p>
                <p className="mt-1 text-xs text-[#6A584C]">
                  Collected at the FC Road billing counter.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
