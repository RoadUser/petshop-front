import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '@/app/store';
import { removeItem, updateQuantity, clear } from '@/features/cart/cartSlice';
import ApiService from '@/services/api-service';
import { enqueue } from '@/features/snackbar/snackbarSlice';
import { useNavigate } from 'react-router-dom';

export default function Checkout() {
  const items = useSelector((s: RootState) => s.cart.items ?? []);
  const dispatch = useDispatch();
  const api = ApiService.getInstance();
  const navigate = useNavigate();

  const total = items.reduce((sum, i) => sum + i.quantity * i.price, 0);

  const createAndPay = async () => {
    if (!items.length) { dispatch(enqueue({ type: 'error', text: 'No items to purchase' })); return; }
    const payload = items.map(i => ({ petId: i.petId, quantity: i.quantity }));

    const created = await api.createOrder(payload);
    if ((created as any)?.error) { dispatch(enqueue({ type: 'error', text: (created as any).error.message || 'CreateOrder failed' })); return; }
    const orderId = (created as any).success.orderId as number;

    const paid = await api.payForOrder(orderId);
    if ((paid as any)?.error) { dispatch(enqueue({ type: 'error', text: (paid as any).error.message || 'PayForOrder failed' })); return; }

    dispatch(enqueue({ type: 'success', text: `Order #${orderId} placed and paid.` }));
    dispatch(clear());
    navigate(`/orders/${orderId}`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-4">Checkout</h2>
      {!items.length ? (
        <div className="card p-6 text-center text-gray-600">Your checkout is empty.</div>
      ) : (
        <div className="card p-4">
          <div className="divide-y">
            {items.map(it => (
              <div className="py-3 flex items-center justify-between" key={it.petId}>
                <div>
                  <div className="font-semibold">{it.name}</div>
                  <div className="text-sm text-gray-600">Price: {it.price}</div>
                </div>
                <div className="flex items-center gap-2">
                  <input type="number" className="input w-24" min={1} value={it.quantity} onChange={e => dispatch(updateQuantity({ petId: it.petId, quantity: Math.max(1, parseInt(e.target.value || '1', 10)) }))} />
                  <button className="btn-secondary" onClick={() => dispatch(removeItem(it.petId))}>Remove</button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mt-4">
            <div className="text-lg">Total</div>
            <div className="text-xl font-bold text-blue-700">{total}</div>
          </div>
          <div className="mt-4 flex gap-2">
            <button className="btn-primary" onClick={createAndPay}>Create & Pay</button>
            <button className="btn-secondary" onClick={() => dispatch(clear())}>Clear</button>
          </div>
        </div>
      )}
    </div>
  );
}
