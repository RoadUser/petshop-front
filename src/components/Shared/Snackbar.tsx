import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '@/app/store';
import { dequeue } from '@/features/snackbar/snackbarSlice';
import { X, CircleAlert, CircleCheck, Info } from 'lucide-react';

export default function Snackbar() {
  const dispatch = useDispatch();
  const queue = useSelector((s: RootState) => s.snackbar.queue);
  const current = queue[0];

  useEffect(() => {
    if (!current) return;
    const t = setTimeout(() => dispatch(dequeue()), 3000);
    return () => clearTimeout(t);
  }, [current, dispatch]);

  if (!current) return null;
  const color = current.type === 'success' ? 'bg-emerald-600' : current.type === 'error' ? 'bg-rose-600' : 'bg-blue-600';
  const Icon = current.type === 'success' ? CircleCheck : current.type === 'error' ? CircleAlert : Info;

  return (
    <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-3 rounded-lg shadow-xl text-white flex items-center gap-3 ${color}`}>
      <Icon className="w-5 h-5" />
      <span>{current.text}</span>
      <button
        aria-label="Close"
        onClick={() => dispatch(dequeue())}
        className="ml-2 hover:opacity-80"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
