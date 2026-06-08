import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ApiService from '@/services/api-service';
import type { OrderWithItems } from '@/types';
import OrderStatusBadge from '@/components/Orders/OrderStatusBadge';
import { useDispatch } from 'react-redux';
import { enqueue } from '@/features/snackbar/snackbarSlice';

export default function OrderDetail() {
  const { id } = useParams();
  const orderId = parseInt(id || '0', 10);
  const api = ApiService.getInstance();
  const [data, setData] = useState<OrderWithItems | null>(null);
  const dispatch = useDispatch();

  useEffect(() => {
    (async () => {
      const res = await api.getOrderById(orderId);
      if ((res as any)?.success) setData((res as any).success as OrderWithItems);
      else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'Failed to load order' }));
    })();
  }, [orderId, api, dispatch]);

  if (!data) return <div className="max-w-5xl mx-auto px-4 py-8">Loading...</div>;

  const { order, items } = data;
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Order #{order.Id}</h2>
        <OrderStatusBadge status={order.Status} />
      </div>
      <div className="card p-4">
        <div className="divide-y">
          {items.map(i => (
            <div key={i.Id} className="py-2 flex items-center justify-between">
              <div>Pet #{i.PetId}</div>
              <div className="text-sm text-gray-600">Qty: {i.Quantity} × {i.UnitPrice}</div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between mt-4">
          <span className="font-semibold">Total</span>
          <span className="text-blue-700 font-bold">{order.TotalPrice}</span>
        </div>
      </div>
    </div>
  );
}
