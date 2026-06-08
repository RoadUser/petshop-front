import { useEffect, useState } from 'react';
import ApiService from '@/services/api-service';
import type { OrderRow } from '@/types';
import OrderStatusBadge from '@/components/Orders/OrderStatusBadge';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { enqueue } from '@/features/snackbar/snackbarSlice';

export default function Orders() {
  const api = ApiService.getInstance();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const dispatch = useDispatch();

  const load = async () => {
    const res = await api.getOrdersByBuyer();
    if ((res as any)?.success) setOrders((res as any).success as OrderRow[]);
    else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'Failed to load orders' }));
  };

  useEffect(() => { void load(); }, []);

  const pay = async (id: number) => {
    const res = await api.payForOrder(id);
    if ((res as any)?.success) { dispatch(enqueue({ type: 'success', text: `Paid for order #${id}` })); await load(); }
    else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'Payment failed' }));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-4">My Orders</h2>
      <div className="card p-4 divide-y">
        {orders.length === 0 && <div className="text-center text-gray-600 py-6">No orders yet.</div>}
        {orders.map(o => (
          <div className="py-3 flex items-center justify-between" key={o.Id}>
            <div>
              <div className="font-semibold">Order #{o.Id}</div>
              <div className="text-sm text-gray-600">Total: {o.TotalPrice}</div>
            </div>
            <div className="flex items-center gap-3">
              <OrderStatusBadge status={o.Status} />
              <Link to={`/orders/${o.Id}`} className="btn-secondary">View</Link>
              {o.Status === 'CREATED' && <button className="btn-primary" onClick={() => void pay(o.Id)}>Pay Now</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
