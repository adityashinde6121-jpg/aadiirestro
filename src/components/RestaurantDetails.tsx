import React from 'react';
import {
  Clock,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Smartphone,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: 'Veg & Non-Veg Kitchens',
    detail: 'Dedicated preparation stations for vibrant vegetarian & robust non-veg classics.',
  },
  {
    icon: UtensilsCrossed,
    title: 'Warm Dine-In',
    detail: 'Terracotta interiors, brass accents, and comfortable family & terrace seating.',
  },
  {
    icon: ShoppingBag,
    title: 'Quick Takeaway',
    detail: 'Hot spill-proof copper-hue packaging ready right at our FC Road counter.',
  },
  {
    icon: Smartphone,
    title: 'Order at Table',
    detail: 'Order directly from your phone with instant SMS confirmation & live kitchen status.',
  },
];

export const RestaurantDetails: React.FC = () => {
  return (
    <section id="about" className="border-b border-[#E4D6C4] bg-[#FAF5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Interior Image + Info Badge */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-[#E4D6C4] bg-white shadow-lg">
              <img
                src="/images/story-dining.jpg"
                alt="Aadi Restro warm terracotta and teakwood dining room on FC Road, Pune"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="border-t border-[#E4D6C4] bg-[#F2E9DC]/70 p-5">
                <p className="font-display text-xl font-bold text-[#1E1612]">
                  Visit Our FC Road Dining Room
                </p>
                <p className="mt-1 text-sm text-[#6A584C]">
                  Crafted for long conversations over steaming handis, crisp garlic naan, and chilled masala chaas.
                </p>
              </div>
            </div>
          </div>

          {/* Story + Details */}
          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C85A32]">
              Our Story &amp; Kitchen
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-[#1E1612] sm:text-4xl">
              Rooted in Pune’s Food Culture, Perfected Over Charcoal
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A3B32]">
              Born along bustling Fergusson College Road, <strong>Aadi Restro</strong> brings together heirloom North Indian copper-pot recipes and Pune’s relaxed café-bistro energy. Every spice blend is stone-ground each morning, our paneer is pressed fresh, and every biryani pot is sealed with hand-rolled dough for authentic dum aroma.
            </p>

            {/* Contact & Hours Grid */}
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border border-[#E4D6C4] bg-white p-4 shadow-xs">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C85A32]/12 text-[#C85A32]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                    Address
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1E1612]">
                    1284, FC Road, Shivajinagar, Pune, Maharashtra 411004
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[#E4D6C4] bg-white p-4 shadow-xs">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D9822B]/15 text-[#A85F16]">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                    Opening Hours
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1E1612]">
                    Open 24 Hours (Mon – Sun)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[#E4D6C4] bg-white p-4 shadow-xs">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1E1612]/8 text-[#1E1612]">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                    Phone
                  </p>
                  <a
                    href="tel:+919359676886"
                    className="mt-0.5 block text-sm font-semibold text-[#1E1612] hover:text-[#C85A32]"
                  >
                    +91 9359676886
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[#E4D6C4] bg-white p-4 shadow-xs">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1E1612]/8 text-[#1E1612]">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6A584C]">
                    Email
                  </p>
                  <a
                    href="mailto:adityashinde6121@gmail.com"
                    className="mt-0.5 block break-all text-sm font-semibold text-[#1E1612] hover:text-[#C85A32]"
                  >
                    adityashinde6121@gmail.com
                  </a>
                </div>
              </div>
            </div>

            {/* Dining Highlights */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[#E4D6C4] bg-[#F2E9DC]/65 p-3.5"
                  >
                    <Icon className="h-4 w-4 text-[#C85A32]" />
                    <p className="mt-2 text-xs font-bold text-[#1E1612]">{item.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#6A584C]">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
