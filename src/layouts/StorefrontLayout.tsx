import React from 'react';
import { Outlet } from 'react-router-dom';
import { StorefrontHeader } from '@/src/components/layout/StorefrontHeader';
import { StorefrontFooter } from '@/src/components/layout/StorefrontFooter';
import { CartDrawer } from '@/src/components/ecommerce/CartDrawer';
import { WhatsAppChatWidget } from '@/src/components/storefront/WhatsAppChatWidget';

export const StorefrontLayout: React.FC = () => {
  return (
    <div className="storefront min-h-screen flex flex-col bg-canvas">
      <StorefrontHeader />
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
      <StorefrontFooter />
      <CartDrawer />
      <WhatsAppChatWidget />
    </div>
  );
};
