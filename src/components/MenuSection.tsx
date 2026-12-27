import React, { useMemo, useState } from 'react';
import { Clock, MessageSquarePlus, Minus, Plus, Search, ShoppingBag } from 'lucide-react';
import { MENU_CATEGORIES } from '../data/menuData';
import { useRestaurant } from '../context/RestaurantContext';
import { DietaryFilter, MenuCategory, MenuItem } from '../types';
import { formatINR } from '../utils/pricing';
import { VegBadge } from './VegBadge';

interface MenuSectionProps {
  onOpenCart: () => void;
}

export const MenuSection: React.FC<MenuSectionProps> = ({ onOpenCart }) => {
  const { menuItems, cart, addToCart, updateCartQuantity, updateCartNote } = useRestaurant();

  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openNoteForId, setOpenNoteForId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (dietaryFilter === 'veg' && !item.isVeg) return false;
      if (dietaryFilter === 'non-veg' && item.isVeg) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    });
  }, [menuItems, selectedCategory, dietaryFilter, searchQuery]);

  const getCartEntry = (id: string) => cart.find((c) => c.menuItemId === id);

  const handleNoteChange = (item: MenuItem, value: string) => {
    setDraftNotes((prev) => ({ ...prev, [item.id]: value }));
    const inCart = getCartEntry(item.id);
    if (inCart) {
      updateCartNote(item.id, value);
    }
  };

  const totalCartItems = cart.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <section id="menu" className="bg-[#FAF5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C85A32]">
              Aadi Kitchen Menu
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-[#1E1612] sm:text-4xl">
              Freshly Prepared to Order
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#6A584C]">
              Order straight from your table or for counter pickup at Aadi Restro, FC Road. Customize spice levels or cooking notes on any dish.
            </p>
          </div>

          {totalCartItems > 0 && (
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 self-start rounded-full bg-[#C85A32] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#A64422] md:self-auto"
            >
              <ShoppingBag className="h-4 w-4" />
              View Cart ({totalCartItems})
            </button>
          )}
        </div>

        {/* Controls Bar: Search + Veg/Non-Veg Toggle */}
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-[#E4D6C4] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A6D5B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes (e.g., Paneer, Biryani, Naan, Coffee)..."
              className="w-full rounded-xl border border-[#E4D6C4] bg-[#FAF5EE] py-2.5 pl-10 pr-4 text-sm text-[#1E1612] placeholder-[#8A6D5B] outline-none transition-colors focus:border-[#C85A32] focus:bg-white"
            />
          </div>

          {/* Veg / Non-Veg Toggle */}
          <div className="inline-flex items-center gap-1 rounded-xl border border-[#E4D6C4] bg-[#FAF5EE] p-1 self-start lg:self-auto">
            {(
              [
                { id: 'all', label: 'All Dishes' },
                { id: 'veg', label: 'Veg Only' },
                { id: 'non-veg', label: 'Non-Veg' },
              ] as const
            ).map((option) => {
              const active = dietaryFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setDietaryFilter(option.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#1E1612] text-[#FAF5EE] shadow-xs'
                      : 'text-[#4A3B32] hover:text-[#1E1612]'
                  }`}
                >
                  {option.id === 'veg' && <VegBadge isVeg size="sm" />}
                  {option.id === 'non-veg' && <VegBadge isVeg={false} size="sm" />}
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {(['All', ...MENU_CATEGORIES] as const).map((category) => {
            const active = selectedCategory === category;
            const count =
              category === 'All'
                ? menuItems.length
                : menuItems.filter((item) => item.category === category).length;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? 'border-[#C85A32] bg-[#C85A32] text-white shadow-sm'
                    : 'border-[#E4D6C4] bg-white text-[#4A3B32] hover:border-[#C85A32]/50 hover:text-[#1E1612]'
                }`}
              >
                <span>{category}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                    active ? 'bg-white/20 text-white' : 'bg-[#F2E9DC] text-[#6A584C]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dish Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-[#D5C3AE] bg-white/70 px-6 py-12 text-center">
            <p className="font-display text-2xl font-bold text-[#1E1612]">
              No matching dishes found
            </p>
            <p className="mt-1 text-sm text-[#6A584C]">
              Try clearing your search or switching dietary/category filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setDietaryFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 rounded-full bg-[#1E1612] px-5 py-2 text-xs font-semibold text-[#FAF5EE] hover:bg-[#C85A32]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {filteredItems.map((item) => {
              const cartEntry = getCartEntry(item.id);
              const noteValue = cartEntry?.note ?? draftNotes[item.id] ?? '';
              const showNoteInput = openNoteForId === item.id || Boolean(noteValue);

              return (
                <article
                  key={item.id}
                  className={`flex flex-col justify-between rounded-3xl border p-5 transition-all sm:p-6 ${
                    item.available
                      ? 'border-[#E4D6C4] bg-white shadow-xs hover:border-[#C85A32]/50 hover:shadow-md'
                      : 'border-[#E4D6C4] bg-[#F2E9DC]/60 opacity-80'
                  }`}
                >
                  <div>
                    {/* Top meta row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <VegBadge isVeg={item.isVeg} showLabel />
                        <span className="rounded-full bg-[#F2E9DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#6A584C]">
                          {item.category}
                        </span>
                        {item.tag && (
                          <span className="rounded-full bg-[#D9822B]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#9C5712]">
                            {item.tag}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 text-xs font-medium text-[#6A584C]">
                        <Clock className="h-3.5 w-3.5 text-[#C85A32]" />
                        <span>{item.prepTime}</span>
                      </div>
                    </div>

                    {/* Title & Price */}
                    <div className="mt-3 flex items-start justify-between gap-4">
                      <h3 className="font-display text-2xl font-bold leading-snug text-[#1E1612]">
                        {item.name}
                      </h3>
                      <span className="shrink-0 text-lg font-bold text-[#1E1612]">
                        {formatINR(item.price)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-[#5C4B40]">
                      {item.description}
                    </p>
                  </div>

                  {/* Action Footer */}
                  <div className="mt-5 border-t border-[#EFE5D8] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenNoteForId((prev) => (prev === item.id ? null : item.id))
                        }
                        disabled={!item.available}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A584C] transition-colors hover:text-[#C85A32] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5" />
                        {showNoteInput ? 'Cooking Note' : 'Add Note (e.g., less spicy)'}
                      </button>

                      {!item.available ? (
                        <span className="rounded-full border border-[#B42318]/30 bg-[#B42318]/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#B42318]">
                          Sold Out
                        </span>
                      ) : cartEntry ? (
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#C85A32] bg-[#C85A32]/10 p-1">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, -1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#1E1612] shadow-xs transition-colors hover:bg-[#C85A32] hover:text-white"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-6 text-center text-sm font-bold text-[#1E1612]">
                            {cartEntry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C85A32] text-white shadow-xs transition-colors hover:bg-[#A64422]"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addToCart(item, draftNotes[item.id] ?? '')}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#1E1612] px-4 py-2 text-xs font-semibold text-[#FAF5EE] transition-all hover:bg-[#C85A32]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add to Cart
                        </button>
                      )}
                    </div>

                    {showNoteInput && item.available && (
                      <div className="mt-3">
                        <input
                          type="text"
                          value={noteValue}
                          onChange={(e) => handleNoteChange(item, e.target.value)}
                          placeholder="Special request: e.g., less spicy, extra butter, no onion..."
                          className="w-full rounded-xl border border-[#E4D6C4] bg-[#FAF5EE] px-3 py-2 text-xs text-[#1E1612] placeholder-[#8A6D5B] outline-none focus:border-[#C85A32] focus:bg-white"
                        />
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
