import React from 'react';
import { ArrowRight, Clock, Compass, MapPin, Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onExploreMenu: () => void;
  onTrackOrder: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreMenu,
  onTrackOrder,
}) => {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#1E1612] text-[#FAF5EE]"
    >
      {/* Warm radial glow accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[#C85A32]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/6 h-80 w-80 rounded-full bg-[#D9822B]/15 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
        {/* Left Copy */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F3B34C]/30 bg-[#2B201A] px-3.5 py-1.5 text-xs font-medium text-[#F3B34C]">
            <MapPin className="h-3.5 w-3.5" />
            <span>FC Road, Pune • Freshly Crafted Daily</span>
          </div>

          <h1 className="font-display mt-6 text-5xl font-bold leading-[1.03] tracking-tight text-[#FAF5EE] sm:text-6xl lg:text-7xl">
            Aadi Restro
          </h1>

          <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#E4D6C4] sm:text-xl">
            Ember-kissed tandoor, slow-simmered copper-pot curries, and timeless Pune hospitality — order directly from your table or pick up fresh at our FC Road counter.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onExploreMenu}
              className="inline-flex items-center gap-2 rounded-full bg-[#C85A32] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#C85A32]/25 transition-all hover:bg-[#D9822B] hover:text-[#1E1612]"
            >
              Explore Menu
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onTrackOrder}
              className="inline-flex items-center gap-2 rounded-full border border-[#E4D6C4]/35 bg-white/5 px-6 py-3.5 text-sm font-semibold text-[#FAF5EE] transition-all hover:border-[#F3B34C] hover:bg-white/10"
            >
              <Compass className="h-4 w-4 text-[#F3B34C]" />
              Track Order
            </button>
          </div>

          {/* Quick Trust Strip */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#BFA995]">
                Hours
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#FAF5EE]">
                <Clock className="h-3.5 w-3.5 text-[#F3B34C]" />
                Open 24 Hours
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#BFA995]">
                Ordering
              </p>
              <p className="mt-1 text-sm font-semibold text-[#FAF5EE]">
                Table Dine-In &amp; Counter
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#BFA995]">
                Kitchens
              </p>
              <p className="mt-1 text-sm font-semibold text-[#FAF5EE]">
                Veg &amp; Non-Veg Specials
              </p>
            </div>
          </div>
        </div>

        {/* Right Visual */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#2B201A] shadow-2xl">
            <img
              src="/images/hero-feast.jpg"
              alt="Aadi Restro spread featuring Paneer Tikka Angara, Murgh Makhani, Garlic Naan, and Hyderabadi Chicken Dum Biryani"
              className="aspect-[16/11] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1612]/85 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#1E1612]/85 px-4 py-3 backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D9822B]/20 text-[#F3B34C]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#FAF5EE]">
                    Charcoal Tandoor &amp; Kacchi Dum
                  </p>
                  <p className="text-[11px] text-[#D7C6B5]">
                    Dine-In Table Service • Counter Takeaway • FC Road, Pune
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[#C85A32] px-3 py-1 text-xs font-semibold text-white">
                ★ 4.8 Loved in Pune
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
