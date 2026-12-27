import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_MENU_ITEMS, INITIAL_ORDERS } from '../data/menuData';
import {
  CartItem,
  FulfillmentMode,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod,
  SettlementAccount,
  SmsNotification,
} from '../types';
import {
  buildOrderConfirmationSms,
  buildStatusUpdateSms,
  calculateTotals,
  estimateOrderMinutes,
  generateNextOrderId,
  resolveInitialPaymentStatus,
} from '../utils/pricing';

const STORAGE_KEYS = {
  MENU: 'aadi_restro_menu_v1',
  ORDERS: 'aadi_restro_orders_v1',
  CART: 'aadi_restro_cart_v1',
  OWNER_AUTH: 'aadi_restro_owner_auth_v1',
  SETTLEMENT: 'aadi_restro_settlement_v1',
  SMS_LOGS: 'aadi_restro_sms_logs_v1',
} as const;

const DEFAULT_SETTLEMENT_ACCOUNT: SettlementAccount = {
  accountHolderName: 'Aadi Restro Owner',
  accountNumber: '031610424698',
  ifscCode: 'IPOS0000001',
  ownerEmail: 'adityashinde6121@gmail.com',
};

export interface PlaceOrderInput {
  customerName: string;
  customerPhone: string;
  fulfillmentMode: FulfillmentMode;
  destinationInfo: string;
  paymentMethod: PaymentMethod;
  paymentDetail?: string;
}

interface RestaurantContextValue {
  menuItems: MenuItem[];
  cart: CartItem[];
  orders: Order[];
  smsLogs: SmsNotification[];
  settlementAccount: SettlementAccount;
  isOwnerAuthenticated: boolean;
  activeTrackedOrderId: string;
  setActiveTrackedOrderId: (id: string) => void;
  addToCart: (item: MenuItem, note?: string) => void;
  updateCartQuantity: (menuItemId: string, delta: number) => void;
  updateCartNote: (menuItemId: string, note: string) => void;
  removeFromCart: (menuItemId: string) => void;
  clearCart: () => void;
  placeOrder: (input: PlaceOrderInput) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  toggleMenuAvailability: (menuItemId: string) => void;
  updateSettlementAccount: (account: SettlementAccount) => void;
  loginOwner: (email: string, password: string) => boolean;
  logoutOwner: () => void;
}

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeStoredOrder(raw: Order): Order {
  const mode = (raw.fulfillmentMode as string) === 'delivery' ? 'dine-in' : raw.fulfillmentMode;
  const statusMap: Record<string, OrderStatus> = {
    'Out for Delivery': 'Ready',
    Delivered: 'Served',
  };
  const status = statusMap[raw.status as string] ?? raw.status;
  const paymentMethod =
    (raw.paymentMethod as string) === 'Cash on Delivery'
      ? 'Pay at Counter'
      : raw.paymentMethod;
  const paymentStatus =
    (raw.paymentStatus as string) === 'Pending (COD)'
      ? 'Pending at Counter'
      : raw.paymentStatus;

  return {
    ...raw,
    fulfillmentMode: mode,
    status,
    paymentMethod,
    paymentStatus,
    totals: {
      subtotal: raw.totals.subtotal,
      gst: raw.totals.gst,
      total: raw.totals.subtotal + raw.totals.gst,
    },
  };
}

function mergeMenuWithDefaults(stored: MenuItem[]): MenuItem[] {
  const byId = new Map(stored.map((item) => [item.id, item]));
  return INITIAL_MENU_ITEMS.map((defaultItem) => {
    const existing = byId.get(defaultItem.id);
    return existing ? { ...defaultItem, available: existing.available } : defaultItem;
  });
}

export const RestaurantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() =>
    mergeMenuWithDefaults(loadFromStorage<MenuItem[]>(STORAGE_KEYS.MENU, INITIAL_MENU_ITEMS))
  );

  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS).map(normalizeStoredOrder)
  );

  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage<CartItem[]>(STORAGE_KEYS.CART, [])
  );

  const [isOwnerAuthenticated, setIsOwnerAuthenticated] = useState<boolean>(() =>
    loadFromStorage<boolean>(STORAGE_KEYS.OWNER_AUTH, false)
  );

  const [settlementAccount, setSettlementAccount] = useState<SettlementAccount>(() =>
    loadFromStorage<SettlementAccount>(STORAGE_KEYS.SETTLEMENT, DEFAULT_SETTLEMENT_ACCOUNT)
  );

  const [smsLogs, setSmsLogs] = useState<SmsNotification[]>(() =>
    loadFromStorage<SmsNotification[]>(
      STORAGE_KEYS.SMS_LOGS,
      INITIAL_ORDERS.map((order) => ({
        id: `sms-init-${order.id}`,
        orderId: order.id,
        phone: order.customerPhone,
        sentAt: order.createdAt,
        type: 'Order & Payment Confirmation' as const,
        message: buildOrderConfirmationSms(order),
      }))
    )
  );

  const [activeTrackedOrderId, setActiveTrackedOrderId] = useState<string>(() => {
    const initial = loadFromStorage<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    return initial.find((o) => o.id === 'AADI-1042')?.id ?? initial[0]?.id ?? '';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.OWNER_AUTH, JSON.stringify(isOwnerAuthenticated));
  }, [isOwnerAuthenticated]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTLEMENT, JSON.stringify(settlementAccount));
  }, [settlementAccount]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SMS_LOGS, JSON.stringify(smsLogs));
  }, [smsLogs]);

  // Keep multiple open tabs synchronized via localStorage events
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (!event.newValue) return;
      try {
        if (event.key === STORAGE_KEYS.ORDERS) {
          setOrders(JSON.parse(event.newValue) as Order[]);
        } else if (event.key === STORAGE_KEYS.MENU) {
          setMenuItems(JSON.parse(event.newValue) as MenuItem[]);
        } else if (event.key === STORAGE_KEYS.SMS_LOGS) {
          setSmsLogs(JSON.parse(event.newValue) as SmsNotification[]);
        }
      } catch {
        // Ignore malformed cross-tab payloads
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addToCart = (item: MenuItem, note = '') => {
    if (!item.available) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === item.id);
      if (existing) {
        return prev.map((c) =>
          c.menuItemId === item.id
            ? { ...c, quantity: c.quantity + 1, note: note || c.note }
            : c
        );
      }
      return [
        ...prev,
        {
          menuItemId: item.id,
          name: item.name,
          isVeg: item.isVeg,
          price: item.price,
          prepMinutes: item.prepMinutes,
          quantity: 1,
          note,
        },
      ];
    });
  };

  const updateCartQuantity = (menuItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.menuItemId === menuItemId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const updateCartNote = (menuItemId: string, note: string) => {
    setCart((prev) =>
      prev.map((c) => (c.menuItemId === menuItemId ? { ...c, note } : c))
    );
  };

  const removeFromCart = (menuItemId: string) => {
    setCart((prev) => prev.filter((c) => c.menuItemId !== menuItemId));
  };

  const clearCart = () => setCart([]);

  const placeOrder = (input: PlaceOrderInput): Order => {
    const newId = generateNextOrderId(orders);
    const totals = calculateTotals(cart);
    const newOrder: Order = {
      id: newId,
      createdAt: new Date().toISOString(),
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      fulfillmentMode: input.fulfillmentMode,
      destinationInfo: input.destinationInfo.trim(),
      items: cart.map((c) => ({ ...c })),
      totals,
      paymentMethod: input.paymentMethod,
      paymentDetail: input.paymentDetail,
      paymentStatus: resolveInitialPaymentStatus(input.paymentMethod),
      status: 'Order Placed',
      estimatedMinutes: estimateOrderMinutes(cart),
    };

    const smsEntry: SmsNotification = {
      id: `sms-${Date.now()}`,
      orderId: newOrder.id,
      phone: newOrder.customerPhone,
      sentAt: newOrder.createdAt,
      type: 'Order & Payment Confirmation',
      message: buildOrderConfirmationSms(newOrder),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setSmsLogs((prev) => [smsEntry, ...prev]);
    setCart([]);
    setActiveTrackedOrderId(newId);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.status === status) return;

    let nextPaymentStatus = target.paymentStatus;
    if (status === 'Served' && nextPaymentStatus !== 'Paid') {
      nextPaymentStatus = 'Paid';
    } else if (status === 'Cancelled' && target.paymentStatus === 'Paid') {
      nextPaymentStatus = 'Refunded';
    }

    const updatedOrder: Order = {
      ...target,
      status,
      paymentStatus: nextPaymentStatus,
    };

    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? updatedOrder : order))
    );

    const statusSms: SmsNotification = {
      id: `sms-${Date.now()}`,
      orderId: updatedOrder.id,
      phone: updatedOrder.customerPhone,
      sentAt: new Date().toISOString(),
      type: 'Status Update',
      message: buildStatusUpdateSms(updatedOrder),
    };
    setSmsLogs((prev) => [statusSms, ...prev]);
  };

  const toggleMenuAvailability = (menuItemId: string) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === menuItemId ? { ...item, available: !item.available } : item
      )
    );
  };

  const updateSettlementAccount = (account: SettlementAccount) => {
    setSettlementAccount({
      accountHolderName: account.accountHolderName.trim() || DEFAULT_SETTLEMENT_ACCOUNT.accountHolderName,
      accountNumber: account.accountNumber.trim(),
      ifscCode: account.ifscCode.trim().toUpperCase(),
      ownerEmail: account.ownerEmail.trim(),
    });
  };

  const loginOwner = (email: string, password: string): boolean => {
    const valid =
      email.trim().toLowerCase() === 'adityashinde6121@gmail.com' &&
      password === '@adi';
    if (valid) {
      setIsOwnerAuthenticated(true);
    }
    return valid;
  };

  const logoutOwner = () => {
    setIsOwnerAuthenticated(false);
  };

  return (
    <RestaurantContext.Provider
      value={{
        menuItems,
        cart,
        orders,
        smsLogs,
        settlementAccount,
        isOwnerAuthenticated,
        activeTrackedOrderId,
        setActiveTrackedOrderId,
        addToCart,
        updateCartQuantity,
        updateCartNote,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        toggleMenuAvailability,
        updateSettlementAccount,
        loginOwner,
        logoutOwner,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};

export function useRestaurant(): RestaurantContextValue {
  const ctx = useContext(RestaurantContext);
  if (!ctx) {
    throw new Error('useRestaurant must be used inside RestaurantProvider');
  }
  return ctx;
}
