import { useState } from 'react';
import type { PetFilter } from '@/types';
import { Filter } from 'lucide-react';

export interface FiltersBarProps {
  onApply: (filter: PetFilter) => void;
  initial?: PetFilter;
}

export default function FiltersBar({ onApply, initial }: FiltersBarProps) {
  const [species, setSpecies] = useState(initial?.species || '');
  const [breed, setBreed] = useState(initial?.breed || '');
  const [activeOnly, setActiveOnly] = useState(!!initial?.activeOnly);
  const [minPrice, setMinPrice] = useState<string>(initial?.minPrice?.toString() || '');
  const [maxPrice, setMaxPrice] = useState<string>(initial?.maxPrice?.toString() || '');

  const apply = () => {
    const f: PetFilter = {
      species: species.trim() || undefined,
      breed: breed.trim() || undefined,
      activeOnly,
      minPrice: minPrice ? parseInt(minPrice, 10) : undefined,
      maxPrice: maxPrice ? parseInt(maxPrice, 10) : undefined
    };
    onApply(f);
  };

  return (
    <div className="card p-4 mb-4">
      <div className="flex items-center gap-3 mb-3">
        <Filter className="w-5 h-5 text-gray-600" />
        <h3 className="text-lg font-semibold">Filters</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        <input className="input" placeholder="Species" value={species} onChange={e => setSpecies(e.target.value)} />
        <input className="input" placeholder="Breed" value={breed} onChange={e => setBreed(e.target.value)} />
        <input className="input" placeholder="Min Price" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
        <input className="input" placeholder="Max Price" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
        <div className="flex items-center gap-2">
          <input id="activeOnly" type="checkbox" checked={activeOnly} onChange={e => setActiveOnly(e.target.checked)} />
          <label htmlFor="activeOnly" className="text-sm text-gray-700">Active only</label>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button className="btn-primary" onClick={apply}>Apply</button>
        <button className="btn-secondary" onClick={() => { setSpecies(''); setBreed(''); setActiveOnly(false); setMinPrice(''); setMaxPrice(''); onApply({}); }}>Reset</button>
      </div>
    </div>
  );
}
