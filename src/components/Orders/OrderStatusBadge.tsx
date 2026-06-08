import type { OrderStatus } from '@/types';

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const color = status === 'FULFILLED' ? 'bg-emerald-100 text-emerald-800' : status === 'PAID' ? 'bg-blue-100 text-blue-800' : status === 'CREATED' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800';
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${color}`}>{status}</span>
  );
}
