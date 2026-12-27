import { CartItem, Order, OrderTotals, PaymentMethod, PaymentStatus } from '../types';

export const GST_RATE = 0.05;

export function calculateTotals(items: CartItem[]): OrderTotals {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gst = Math.round(subtotal * GST_RATE);
  const total = subtotal + gst;

  return {
    subtotal,
    gst,
    total,
  };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function generateNextOrderId(existingOrders: Order[]): string {
  const maxNum = existingOrders.reduce((max, order) => {
    const match = order.id.match(/^AADI-(\d+)$/);
    if (!match) return max;
    const num = Number.parseInt(match[1], 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 1043);
  return `AADI-${maxNum + 1}`;
}

export function estimateOrderMinutes(items: CartItem[]): number {
  const maxPrep = items.reduce((max, item) => Math.max(max, item.prepMinutes), 15);
  return maxPrep + 4;
}

export function resolveInitialPaymentStatus(method: PaymentMethod): PaymentStatus {
  switch (method) {
    case 'UPI (GPay / PhonePe / Paytm)':
    case 'Credit / Debit Card':
      return 'Paid';
    case 'Pay at Counter':
      return 'Pending at Counter';
  }
}

export function formatOrderTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildOrderConfirmationSms(order: Order): string {
  const itemSummary = order.items
    .map((item) => {
      const noteText = item.note ? ` (${item.note})` : '';
      return `${item.quantity}x ${item.name}${noteText} [${formatINR(item.price * item.quantity)}]`;
    })
    .join(', ');

  const paymentSummary =
    order.paymentStatus === 'Paid'
      ? `Payment DONE (${formatINR(order.totals.total)} via ${order.paymentMethod})`
      : `Total ${formatINR(order.totals.total)} • ${order.paymentStatus}`;

  return `Aadi Restro Pune: Order ${order.id} confirmed for ${order.customerName}! Items: ${itemSummary}. ${paymentSummary}. Est. ${order.estimatedMinutes} mins.`;
}

export function buildStatusUpdateSms(order: Order): string {
  return `Aadi Restro Pune: Order ${order.id} status updated to "${order.status}". Total: ${formatINR(order.totals.total)} (${order.paymentStatus}).`;
}

