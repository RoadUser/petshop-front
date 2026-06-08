import { useEffect, useState } from 'react';
import ApiService from '@/services/api-service';
import type { Pet, PetFilter } from '@/types';
import { useDispatch } from 'react-redux';
import { enqueue } from '@/features/snackbar/snackbarSlice';
import FiltersBar from '@/components/Pets/FiltersBar';
import Pagination from '@/components/Pets/Pagination';
import { Link } from 'react-router-dom';

export default function Home() {
  const api = ApiService.getInstance();
  const dispatch = useDispatch();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<PetFilter>({ activeOnly: true });
  const [offset, setOffset] = useState(0);
  const limit = 12;

  const load = async () => {
    setLoading(true);
    const res = await api.listPets(filter, { offset, limit });
    if ((res as any)?.success) setPets((res as any).success as Pet[]);
    else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'Failed to load pets' }));
    setLoading(false);
  };

  useEffect(() => { void load(); }, [offset, filter]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white mb-6">
        <h2 className="text-3xl font-bold">Find your companion</h2>
        <p className="text-blue-100 mt-2">Browse available pets, filter by species and breed, and bring home happiness.</p>
      </div>

      <FiltersBar onApply={f => { setOffset(0); setFilter(f); }} initial={filter} />

      {loading ? <div className="text-center py-12 text-gray-600">Loading...</div> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {pets.map(p => (
            <Link key={p.Id} to={`/pets/${p.Id}`} className="card p-4 hover:shadow-xl transition">
              <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden">
                {p.ImageURI ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.ImageURI} alt={p.Name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                )}
              </div>
              <h3 className="font-semibold">{p.Name}</h3>
              <p className="text-sm text-gray-600">{p.Species}{p.Breed ? ` • ${p.Breed}` : ''}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-blue-700 font-semibold">{p.Price}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${p.IsActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'}`}>{p.IsActive ? 'Active' : 'Inactive'}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Available: {p.QuantityAvailable}</p>
            </Link>
          ))}
        </div>
      )}

      <Pagination offset={offset} limit={limit} onChange={setOffset} />
    </div>
  );
}
