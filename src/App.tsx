/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { ErrorBoundary } from '@/src/components/common/ErrorBoundary';
import { AppRouter } from '@/src/routes/AppRouter';
import { RBAC_STORAGE_KEY, useRbacStore } from '@/src/stores/useRbacStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

export default function App() {
  // Cross-tab permission, role, and user status synchronization
  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === RBAC_STORAGE_KEY) {
        useRbacStore.persist.rehydrate();
        queryClient.invalidateQueries({ queryKey: ['rbac'] });
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AppRouter />
        <Toaster position="bottom-right" richColors closeButton />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
