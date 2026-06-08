import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Home as HomeIcon, ShoppingCart, User, Settings, Coins } from 'lucide-react';
import ContractService from '@/services/contract-service';
import ApiService from '@/services/api-service';
import { setPublicKey } from '@/features/auth/authSlice';
import type { RootState } from '@/app/store';
import { enqueue } from '@/features/snackbar/snackbarSlice';

export default function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const api = ApiService.getInstance();
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState<number | null>(null);
  const pubKey = useSelector((s: RootState) => s.auth.pubKeyHex);

  useEffect(() => {
    (async () => {
      try {
        await ContractService.getInstance().init();
        const pk = ContractService.getInstance().getPublicKeyHex();
        dispatch(setPublicKey(pk));
      } catch (e: any) {
        dispatch(enqueue({ type: 'error', text: e?.message || 'Initialization failed' }));
      } finally {
        setLoading(false);
      }
    })();
  }, [dispatch]);

  useEffect(() => {
    (async () => {
      const res = await api.getBalance();
      if ((res as any)?.success?.balance !== undefined) setBalance((res as any).success.balance);
    })();
  }, []);

  const deposit = async () => {
    const amountStr = prompt('Deposit amount (integer, e.g. 100000):');
    if (!amountStr) return;
    const amount = parseInt(amountStr, 10);
    if (!Number.isInteger(amount) || amount <= 0) {
      dispatch(enqueue({ type: 'error', text: 'Invalid amount' }));
      return;
    }
    const res = await api.deposit(amount);
    if ((res as any)?.success?.balance !== undefined) {
      setBalance((res as any).success.balance);
      dispatch(enqueue({ type: 'success', text: 'Deposit successful' }));
    } else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'Deposit failed' }));
  };

  const withdraw = async () => {
    const amountStr = prompt('Withdraw amount (integer):');
    if (!amountStr) return;
    const amount = parseInt(amountStr, 10);
    if (!Number.isInteger(amount) || amount <= 0) {
      dispatch(enqueue({ type: 'error', text: 'Invalid amount' }));
      return;
    }
    const res = await api.withdraw(amount);
    if ((res as any)?.success?.balance !== undefined) {
      setBalance((res as any).success.balance);
      dispatch(enqueue({ type: 'success', text: 'Withdraw successful' }));
    } else dispatch(enqueue({ type: 'error', text: (res as any)?.error?.message || 'Withdraw failed' }));
  };

  const adminMode = (import.meta.env.VITE_ADMIN_MODE || 'false') === 'true';
  const appName = import.meta.env.VITE_APP_NAME || 'Pet Shop';

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <HomeIcon className="w-6 h-6" />
            <h1 className="text-xl font-bold">{appName}</h1>
          </div>
          <nav className="flex items-center gap-4">
            <Link to="/" className="hover:underline">Explore</Link>
            <Link to="/orders" className="hover:underline">My Orders</Link>
            {adminMode && (<Link to="/admin" className="hover:underline">Admin</Link>)}
            <button className="btn-secondary flex items-center gap-2" onClick={() => navigate('/checkout')}>
              <ShoppingCart className="w-4 h-4" /> Checkout
            </button>
          </nav>
        </div>
      </header>

      <div className="bg-gray-100 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 text-gray-700">
            <User className="w-4 h-4" />
            <span className="text-sm">Your Address:</span>
            <code className="text-xs bg-white px-2 py-1 rounded border border-gray-200">{pubKey || 'Not available in mock mode'}</code>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-gray-700 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
              <Coins className="w-4 h-4" />
              <span className="text-sm">Balance:</span>
              <strong className="text-sm">{balance ?? '—'}</strong>
            </div>
            <button className="btn-secondary" onClick={deposit}>Deposit</button>
            <button className="btn-secondary" onClick={withdraw}>Withdraw</button>
            <Link to="/settings" className="btn-secondary hidden"><Settings className="w-4 h-4" /></Link>
          </div>
        </div>
      </div>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-gray-100 py-6 text-center text-gray-600 text-sm border-t border-gray-200">
        © {new Date().getFullYear()} {appName}. All rights reserved.
      </footer>
    </div>
  );
}
