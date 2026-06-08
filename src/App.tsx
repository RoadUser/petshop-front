import { useEffect, useState } from 'react';
import AppRoutes from '@/routes/routes';
import Snackbar from '@/components/Shared/Snackbar';
import ContractService from '@/services/contract-service';
import Loading from '@/components/Shared/Loading';

export default function App() {
  const [initialized, setInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        // ContractService is also initialized in Layout to populate pk & balance
        await ContractService.getInstance().init();
        setInitialized(true);
      } catch (e: any) {
        setError(e?.message || 'Failed to initialize HotPocket client. Please check that VITE_CONTRACT_URLS is configured, or set VITE_MOCK_MODE=true.');
      }
    })();
  }, []);

  if (error) return <div className="min-h-screen flex items-center justify-center"><div className="card p-6 max-w-lg text-center"><h2 className="text-xl font-semibold mb-2">Initialization Error</h2><p className="text-gray-600">{error}</p></div></div>;
  if (!initialized) return <Loading text="Initializing..." />;

  return (
    <>
      <AppRoutes />
      <Snackbar />
    </>
  );
}
