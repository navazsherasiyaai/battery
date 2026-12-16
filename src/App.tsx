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
import { processDueWork, matchedContacts } from '@/src/services/messaging';
import { useEcosystemStore as eco } from '@/src/stores/useEcosystemStore';
import { useOperationsStore as ops } from '@/src/stores/useOperationsStore';
import { useCartStore as cart, snapshotCart } from '@/src/stores/useCartStore';
import { useAuthStore as auth } from '@/src/stores/useAuthStore';
import { useCatalogueStore as catalogue } from '@/src/stores/useCatalogueStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

export default function App() {
  useEffect(() => {
    const stopContacts = eco.subscribe((s, prev) => {
      if (s.crmContacts !== prev.crmContacts || s.crmSegments !== prev.crmSegments) {
        const segments = s.crmSegments.map((seg) => ({
          ...seg,
          memberCount: matchedContacts(s.crmContacts, seg).length,
        }));
        if (segments.some((seg, i) => seg.memberCount !== s.crmSegments[i].memberCount))
          eco.setState({ crmSegments: segments });
      }
    });
    const stopPreferences = ops.subscribe((s, prev) => {
      if (s.customers === prev.customers) return;
      for (const c of s.customers) {
        const old = prev.customers.find((x) => x.id === c.id);
        if (old === c) continue;
        const contact = eco.getState().crmContacts.find((x) => x.customerId === c.id || x.phone === c.phone);
        if (
          contact &&
          old &&
          (c.whatsappOptIn !== old.whatsappOptIn ||
            c.whatsappNumber !== old.whatsappNumber ||
            c.emailOptIn !== old.emailOptIn)
        )
          eco
            .getState()
            .updateCrmContact(contact.id, {
              whatsappOptIn: c.whatsappOptIn ?? false,
              whatsappNumber: c.whatsappNumber || c.phone,
              emailOptIn: c.emailOptIn ?? false,
            });
        if (!old && !contact && !c.totalOrders)
          eco
            .getState()
            .addCrmContact({
              customerId: c.id,
              name: c.name,
              email: c.email,
              phone: c.phone,
              whatsappNumber: c.phone,
              whatsappOptIn: !!c.whatsappOptIn,
              emailOptIn: !!c.emailOptIn,
              city: c.city,
              tags: ['New customer'],
              leadSource: 'Website',
              notes: '',
              assignedAgentName: 'Unassigned',
              totalOrders: 0,
              lifetimeValue: 0,
            });
      }
    });
    const stopProfile = auth.subscribe((s, prev) => {
      if (s.customerProfile.id === prev.customerProfile.id) return;
      sessionStorage.removeItem('lastOrder');
      localStorage.removeItem('voltora-last-cart');
      const previous = cart.getState();
      if (prev.isCustomerAuthenticated) {
        localStorage.setItem(
          'voltora-shopping-' + prev.customerProfile.id,
          JSON.stringify({
            items: previous.items,
            wishlistIds: previous.wishlistIds,
            appliedCouponCode: previous.appliedCouponCode,
          })
        );
      }
      const saved = JSON.parse(localStorage.getItem('voltora-shopping-' + s.customerProfile.id) || '{}');
      const guestCart = !prev.isCustomerAuthenticated && previous.items.length > 0;
      cart.setState({
        items: guestCart ? [...previous.items] : saved.items || [],
        appliedCouponCode: guestCart ? previous.appliedCouponCode : saved.appliedCouponCode || null,
        wishlistIds: saved.wishlistIds || [],
        compareIds: [],
        recentlyViewedIds: [],
        recentSearches: [],
        isDrawerOpen: false,
      });
    });
    const stopCart = cart.subscribe((s, prev) => {
      if (s.items === prev.items) return;
      const profile = auth.getState();
      if (!s.items.length || !profile.isCustomerAuthenticated) localStorage.removeItem('voltora-last-cart');
      else
        localStorage.setItem(
          'voltora-last-cart',
          JSON.stringify({ id: profile.customerProfile.id, at: Date.now() })
        );
    });
    function tick() {
      const saved = localStorage.getItem('voltora-last-cart');
      if (saved) {
        const { id, at } = JSON.parse(saved);
        const { items, selectedCity, getSummary } = cart.getState();
        const { customerProfile: c, isCustomerAuthenticated } = auth.getState();
        if (isCustomerAuthenticated && id === c.id && items.length && Date.now() - at >= 30 * 60000) {
          localStorage.removeItem('voltora-last-cart');
          const summary = getSummary();
          const record = eco
            .getState()
            .recordAbandonedCart({
              customerId: id,
              customerName: c.name,
              email: c.email,
              phone: c.phone,
              city: selectedCity,
              ...snapshotCart(items, summary),
            });
          eco.setState((s) => ({
            abandonedCarts: s.abandonedCarts.map((x) =>
              x.id === record.id ? { ...x, abandonedAt: new Date(at).toISOString() } : x
            ),
          }));
        }
      }
      processDueWork();
    }
    tick();
    const timer = window.setInterval(tick, 5000);
    return () => {
      stopContacts();
      stopPreferences();
      stopProfile();
      stopCart();
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === 'voltora-ecosystem-store-v1') eco.persist.rehydrate();
      if (e.key === 'voltora-operations-store-v1') ops.persist.rehydrate();
      if (e.key === 'voltora-catalogue-store-v1') catalogue.persist.rehydrate();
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
        <Toaster position="top-center" richColors closeButton toastOptions={{ style: { fontFamily: "var(--font-sans)", borderRadius: "14px" } }} />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
