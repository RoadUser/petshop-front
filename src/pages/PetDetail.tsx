import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ApiService from '@/services/api-service';
import type { Pet } from '@/types';
import { useDispatch } from 'react-redux';
import { enqueue } from '@/features/snackbar/snackbarSlice';
import { addItem } from '@/features/cart/cartSlice';

export default function PetDetail() {
  const { id } = useParams();
  const api = ApiService.getInstance();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const petId = parseInt(id || '0', 10);
  const [pet, setPet] = useState<Pet | null>(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    (async () => {
      const res = await api.getPetById(petId);
      if ((res as any)?.success) setPet((res as any).success as Pet);
      else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'Failed to load pet' }));
    })();
  }, [petId, api, dispatch]);

  const addToCart = () => {
    if (!pet) return;
    if (qty <= 0) { dispatch(enqueue({ type: 'error', text: 'Quantity must be > 0' })); return; }
    dispatch(addItem({ petId: pet.Id, name: pet.Name, price: pet.Price, quantity: qty, imageURI: pet.ImageURI }));
    dispatch(enqueue({ type: 'success', text: 'Added to checkout' }));
    navigate('/checkout');
  };

  if (!pet) return <div className="max-w-5xl mx-auto px-4 py-8">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="card p-4">
        <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
          {pet.ImageURI ? <img src={pet.ImageURI} alt={pet.Name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>}
        </div>
      </div>
      <div>
        <h2 className="text-2xl font-bold">{pet.Name}</h2>
        <p className="text-gray-600 mt-1">{pet.Species}{pet.Breed ? ` • ${pet.Breed}` : ''}</p>
        <div className="mt-3 text-2xl text-blue-700 font-bold">{pet.Price}</div>
        <p className="text-sm text-gray-500 mt-1">Available: {pet.QuantityAvailable}</p>
        <p className="mt-4 text-gray-700 whitespace-pre-wrap">{pet.Description || 'No description'}</p>

        <div className="mt-6 flex items-center gap-3">
          <label className="label">Quantity</label>
          <input
            type="number"
            className="input w-24"
            min={1}
            max={Math.max(1, pet.QuantityAvailable)}
            value={qty}
            onChange={e => setQty(Math.max(1, parseInt(e.target.value || '1', 10)))}
          />
          <button className="btn-primary" onClick={addToCart} disabled={!pet.IsActive || pet.QuantityAvailable <= 0}>Add to Order</button>
        </div>
      </div>
    </div>
  );
}
