import { useEffect, useState } from 'react';
import ApiService from '@/services/api-service';
import type { Pet, OrderRow } from '@/types';
import { useDispatch } from 'react-redux';
import { enqueue } from '@/features/snackbar/snackbarSlice';

export default function AdminDashboard() {
  const adminMode = (import.meta.env.VITE_ADMIN_MODE || 'false') === 'true';
  const api = ApiService.getInstance();
  const dispatch = useDispatch();
  const [pets, setPets] = useState<Pet[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);

  const [form, setForm] = useState({ name: '', species: '', breed: '', sex: '', ageMonths: '', description: '', price: '', quantityAvailable: '', imageURI: '' });

  const load = async () => {
    const list = await api.listPets({ }, { offset: 0, limit: 50 });
    if ((list as any)?.success) setPets((list as any).success as Pet[]);
    const os = await api.getOrdersByBuyer(undefined, { offset: 0, limit: 100 });
    if ((os as any)?.success) setOrders((os as any).success as OrderRow[]);
  };

  useEffect(() => { void load(); }, []);

  if (!adminMode) return <div className="max-w-6xl mx-auto px-4 py-8">Admin mode disabled. Set VITE_ADMIN_MODE=true to view.</div>;

  const addPet = async () => {
    const payload = {
      name: form.name.trim(),
      species: form.species.trim(),
      breed: form.breed || undefined,
      sex: form.sex || undefined,
      ageMonths: form.ageMonths ? parseInt(form.ageMonths, 10) : undefined,
      description: form.description || undefined,
      price: parseInt(form.price, 10),
      quantityAvailable: parseInt(form.quantityAvailable, 10),
      imageURI: form.imageURI || undefined,
    };
    const res = await api.addPet(payload as any);
    if ((res as any)?.success) { dispatch(enqueue({ type: 'success', text: `Added pet #${(res as any).success.id}` })); await load(); }
    else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'AddPet failed' }));
  };

  const toggleActive = async (pet: Pet) => {
    const res = await api.setPetActive(pet.Id, pet.IsActive ? false : true);
    if ((res as any)?.success) { dispatch(enqueue({ type: 'success', text: 'Updated active state' })); await load(); }
    else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'SetPetActive failed' }));
  };

  const changePrice = async (pet: Pet) => {
    const p = prompt('New price:', String(pet.Price));
    if (!p) return;
    const np = parseInt(p, 10);
    const res = await api.setPetPrice(pet.Id, np);
    if ((res as any)?.success) { dispatch(enqueue({ type: 'success', text: 'Price updated' })); await load(); }
    else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'SetPetPrice failed' }));
  };

  const adjustQty = async (pet: Pet) => {
    const d = prompt('Adjust quantity by (delta):');
    if (!d) return;
    const delta = parseInt(d, 10);
    const res = await api.adjustPetQuantity(pet.Id, delta);
    if ((res as any)?.success) { dispatch(enqueue({ type: 'success', text: 'Quantity adjusted' })); await load(); }
    else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'AdjustPetQuantity failed' }));
  };

  const fulfill = async (o: OrderRow) => {
    const res = await api.fulfillOrder(o.Id);
    if ((res as any)?.success) { dispatch(enqueue({ type: 'success', text: `Order #${o.Id} fulfilled` })); await load(); }
    else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'FulfillOrder failed' }));
  };

  const cancel = async (o: OrderRow) => {
    const res = await api.cancelOrder(o.Id);
    if ((res as any)?.success) { dispatch(enqueue({ type: 'success', text: `Order #${o.Id} cancelled` })); await load(); }
    else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'CancelOrder failed' }));
  };

  const releaseReservations = async () => {
    const idsStr = prompt('Order IDs to release (comma separated):');
    if (!idsStr) return;
    const orderIds = idsStr.split(',').map(s => parseInt(s.trim(), 10)).filter(n => Number.isInteger(n));
    const res = await api.releaseUnpaidReservations(orderIds);
    if ((res as any)?.success) { dispatch(enqueue({ type: 'success', text: 'Reservations released' })); await load(); }
    else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'Action failed' }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-4">Admin • Pets</h2>
        <div className="card p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input className="input" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <input className="input" placeholder="Species" value={form.species} onChange={e => setForm({ ...form, species: e.target.value })} />
            <input className="input" placeholder="Breed" value={form.breed} onChange={e => setForm({ ...form, breed: e.target.value })} />
            <input className="input" placeholder="Sex" value={form.sex} onChange={e => setForm({ ...form, sex: e.target.value })} />
            <input className="input" placeholder="Age Months" value={form.ageMonths} onChange={e => setForm({ ...form, ageMonths: e.target.value })} />
            <input className="input" placeholder="Price" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
            <input className="input" placeholder="Quantity Available" value={form.quantityAvailable} onChange={e => setForm({ ...form, quantityAvailable: e.target.value })} />
            <input className="input" placeholder="Image URI" value={form.imageURI} onChange={e => setForm({ ...form, imageURI: e.target.value })} />
            <textarea className="input md:col-span-3" placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="mt-3">
            <button className="btn-primary" onClick={addPet}>Add Pet</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pets.map(p => (
            <div key={p.Id} className="card p-4">
              <div className="font-semibold">#{p.Id} {p.Name}</div>
              <div className="text-sm text-gray-600">{p.Species}{p.Breed ? ` • ${p.Breed}` : ''}</div>
              <div className="flex items-center justify-between mt-2">
                <span>Price: {p.Price}</span>
                <button className="btn-secondary" onClick={() => void changePrice(p)}>Change Price</button>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span>Qty: {p.QuantityAvailable}</span>
                <button className="btn-secondary" onClick={() => void adjustQty(p)}>Adjust Qty</button>
              </div>
              <div className="mt-2">
                <button className="btn-secondary" onClick={() => void toggleActive(p)}>{p.IsActive ? 'Deactivate' : 'Activate'}</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold">Admin • Orders</h2>
          <button className="btn-secondary" onClick={releaseReservations}>Release Unpaid Reservations</button>
        </div>
        <div className="card p-4 divide-y">
          {orders.map(o => (
            <div key={o.Id} className="py-3 flex items-center justify-between">
              <div>
                <div className="font-semibold">Order #{o.Id}</div>
                <div className="text-sm text-gray-600">Total: {o.TotalPrice} • Buyer: {o.Buyer.slice(0, 12)}...</div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 text-xs rounded-full ${o.Status === 'CREATED' ? 'bg-amber-100 text-amber-800' : o.Status === 'PAID' ? 'bg-blue-100 text-blue-800' : o.Status === 'FULFILLED' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{o.Status}</span>
                {o.Status === 'PAID' && <button className="btn-primary" onClick={() => void fulfill(o)}>Fulfill</button>}
                {o.Status !== 'FULFILLED' && <button className="btn-secondary" onClick={() => void cancel(o)}>Cancel</button>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
