import React from 'react';
import { Flame, Mail, MapPin, Phone } from 'lucide-react';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenOwner: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateSection,
  onOpenOwner,
}) => {
  return (
    <footer className="bg-[#1E1612] text-[#D7C6B5]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C85A32] text-white">
              <Flame className="h-4 w-4" />
            </span>
            <span className="font-display text-2xl font-bold text-[#FAF5EE]">
              Aadi Restro
            </span>
          </div>
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#BFA995]">
            Charcoal tandoor, slow-simmered Indian curries, and warm Pune dining on Fergusson College Road.
          </p>
        </div>

        <div className="space-y-2 text-xs">
          <p className="font-bold uppercase tracking-wider text-[#F3B34C]">
            Visit &amp; Contact
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-[#C85A32]" />
            1284, FC Road, Shivajinagar, Pune 411004
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 text-[#C85A32]" />
            <a href="tel:+919359676886" className="hover:text-white">
              +91 9359676886
            </a>{' '}
            • Open 24 Hours
          </p>
          <p className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 text-[#C85A32]" />
            <a href="mailto:adityashinde6121@gmail.com" className="hover:text-white">
              adityashinde6121@gmail.com
            </a>
          </p>
        </div>

        <div className="space-y-2 text-xs">
          <p className="font-bold uppercase tracking-wider text-[#F3B34C]">
            Quick Links
          </p>
          <div className="flex flex-col items-start gap-1.5">
            <button
              type="button"
              onClick={() => onNavigateSection('menu')}
              className="hover:text-white"
            >
              Explore Menu
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('track-order')}
              className="hover:text-white"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={onOpenOwner}
              className="hover:text-white"
            >
              Owner Console
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-[11px] text-[#9B8574]">
        © {new Date().getFullYear()} Aadi Restro, Pune. All prices in INR (₹) + 5% GST.
      </div>
    </footer>
  );
};
