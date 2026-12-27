import React, { useState } from 'react';
import { CheckCircle2, MessageSquareText } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MenuSection } from './components/MenuSection';
import { Navbar } from './components/Navbar';
import { OrderTracker } from './components/OrderTracker';
import { OwnerDashboard } from './components/OwnerDashboard';
import { OwnerLoginModal } from './components/OwnerLoginModal';
import { RestaurantDetails } from './components/RestaurantDetails';
import { RestaurantProvider, useRestaurant } from './context/RestaurantContext';
import { Order } from './types';
import { formatINR } from './utils/pricing';

const AppShell: React.FC = () => {
  const { isOwnerAuthenticated, setActiveTrackedOrderId } = useRestaurant();

  const [activeView, setActiveView] = useState<'storefront' | 'owner'>('storefront');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [bannerNotice, setBannerNotice] = useState<{
    title: string;
    smsPreview: string;
  } | null>(null);

  const scrollToSection = (sectionId: string) => {
    setActiveView('storefront');
    window.requestAnimationFrame(() => {
      setTimeout(() => {
        if (sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    });
  };

  const handleOpenOwner = () => {
    if (isOwnerAuthenticated) {
      setActiveView('owner');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setLoginModalOpen(true);
    }
  };

  const handleOrderPlaced = (order: Order) => {
    setCheckoutOpen(false);
    setCartOpen(false);
    setActiveTrackedOrderId(order.id);
    setBannerNotice({
      title: `Order ${order.id} placed • SMS sent to +91 ${order.customerPhone}`,
      smsPreview: `${order.items.length} item(s) • ${formatINR(order.totals.total)} (${order.paymentStatus})`,
    });
    scrollToSection('track-order');
    setTimeout(() => setBannerNotice(null), 8000);
  };

  return (
    <div className="min-h-screen bg-[#FAF5EE] text-[#1E1612]">
      <Navbar
        activeView={activeView}
        onNavigateSection={scrollToSection}
        onOpenCart={() => setCartOpen(true)}
        onOpenOwner={handleOpenOwner}
      />

      {bannerNotice && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-[#1E7A3E]/30 bg-[#1E1612] px-4 py-3 text-[#FAF5EE] shadow-xl">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4ADE80]" />
            <span>{bannerNotice.title}</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 pl-6 text-xs text-[#D7C6B5]">
            <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-[#F3B34C]" />
            <span>{bannerNotice.smsPreview}</span>
          </div>
        </div>
      )}

      {activeView === 'owner' && isOwnerAuthenticated ? (
        <OwnerDashboard
          onBackToStorefront={() => scrollToSection('top')}
          onTrackSpecificOrder={(orderId) => {
            setActiveTrackedOrderId(orderId);
            scrollToSection('track-order');
          }}
        />
      ) : (
        <main>
          <HeroSection
            onExploreMenu={() => scrollToSection('menu')}
            onTrackOrder={() => scrollToSection('track-order')}
          />
          <RestaurantDetails />
          <MenuSection onOpenCart={() => setCartOpen(true)} />
          <OrderTracker />
        </main>
      )}

      <Footer
        onNavigateSection={scrollToSection}
        onOpenOwner={handleOpenOwner}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onOrderPlaced={handleOrderPlaced}
      />

      <OwnerLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={() => {
          setLoginModalOpen(false);
          setActiveView('owner');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
};

export function App() {
  return (
    <RestaurantProvider>
      <AppShell />
    </RestaurantProvider>
  );
}

export default App;
