import React, { useState } from 'react';
import { Flame, Lock, Menu, ShoppingBag, ShieldCheck, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { calculateTotals, formatINR } from '../utils/pricing';

interface NavbarProps {
  activeView: 'storefront' | 'owner';
  onNavigateSection: (sectionId: string) => void;
  onOpenCart: () => void;
  onOpenOwner: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigateSection,
  onOpenCart,
  onOpenOwner,
}) => {
  const { cart, isOwnerAuthenticated } = useRestaurant();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const { subtotal } = calculateTotals(cart);

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4D6C4] bg-[#FAF5EE]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleLinkClick('top')}
          className="group flex items-center gap-2.5 text-left"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E1612] text-[#F3B34C] shadow-sm transition-transform group-hover:scale-105">
            <Flame className="h-5 w-5" />
          </span>
          <div>
            <span className="font-display block text-2xl font-bold leading-none tracking-tight text-[#1E1612]">
              Aadi Restro
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#8A6D5B]">
              FC Road • Pune
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => handleLinkClick('about')}
            className={`text-sm font-medium transition-colors ${
              activeView === 'storefront'
                ? 'text-[#4A3B32] hover:text-[#C85A32]'
                : 'text-[#6A584C] hover:text-[#1E1612]'
            }`}
          >
            Story &amp; Details
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('menu')}
            className="text-sm font-medium text-[#4A3B32] transition-colors hover:text-[#C85A32]"
          >
            Menu
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('track-order')}
            className="text-sm font-medium text-[#4A3B32] transition-colors hover:text-[#C85A32]"
          >
            Track Order
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenOwner}
            className={`hidden items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all sm:inline-flex ${
              isOwnerAuthenticated
                ? 'border-[#C85A32] bg-[#C85A32]/10 text-[#A64422] hover:bg-[#C85A32]/20'
                : 'border-[#D5C3AE] bg-white/80 text-[#3B2E26] hover:border-[#1E1612] hover:bg-[#1E1612] hover:text-[#FAF5EE]'
            }`}
          >
            {isOwnerAuthenticated ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5" />
                Owner Dashboard
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" />
                Owner Login
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex items-center gap-2 rounded-full bg-[#1E1612] px-4 py-2 text-sm font-semibold text-[#FAF5EE] shadow-sm transition-all hover:bg-[#C85A32]"
            aria-label="Open Cart"
          >
            <ShoppingBag className="h-4 w-4 text-[#F3B34C]" />
            <span>Cart</span>
            {totalItems > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#D9822B] px-2 py-0.5 text-xs font-bold text-[#1E1612]">
                {totalItems} • {formatINR(subtotal)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D5C3AE] text-[#1E1612] md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E4D6C4] bg-[#FAF5EE] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => handleLinkClick('about')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#2B201A] hover:bg-[#F2E9DC]"
            >
              Story &amp; Details
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('menu')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#2B201A] hover:bg-[#F2E9DC]"
            >
              Explore Menu
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('track-order')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#2B201A] hover:bg-[#F2E9DC]"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenOwner();
              }}
              className="flex items-center gap-2 rounded-lg border border-[#D5C3AE] bg-white px-3 py-2 text-left text-sm font-semibold text-[#1E1612]"
            >
              {isOwnerAuthenticated ? (
                <>
                  <ShieldCheck className="h-4 w-4 text-[#C85A32]" />
                  Owner Dashboard
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 text-[#C85A32]" />
                  Owner Login
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
