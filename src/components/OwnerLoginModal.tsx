import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

interface OwnerLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

export const OwnerLoginModal: React.FC<OwnerLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  const { loginOwner } = useRestaurant();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (loginOwner(email, password)) {
      setEmail('');
      setPassword('');
      onLoginSuccess();
    } else {
      setError('Invalid owner email or password. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Owner Login"
    >
      <div
        className="fixed inset-0 bg-[#1E1612]/70 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-[#E4D6C4] bg-[#FAF5EE] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E4D6C4] bg-[#1E1612] px-6 py-4 text-[#FAF5EE]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C85A32] text-white">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold leading-none">
                Owner Login
              </h2>
              <p className="mt-1 text-xs text-[#D7C6B5]">
                Aadi Restro Kitchen &amp; Order Console
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#D7C6B5] hover:bg-white/10 hover:text-white"
            aria-label="Close login modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label
              htmlFor="owner-email"
              className="mb-1 block text-xs font-semibold text-[#3B2E26]"
            >
              Owner Email
            </label>
            <input
              id="owner-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter owner email"
              className="w-full rounded-xl border border-[#E4D6C4] bg-white px-3.5 py-2.5 text-sm text-[#1E1612] outline-none focus:border-[#C85A32]"
            />
          </div>

          <div>
            <label
              htmlFor="owner-password"
              className="mb-1 block text-xs font-semibold text-[#3B2E26]"
            >
              Password
            </label>
            <input
              id="owner-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-[#E4D6C4] bg-white px-3.5 py-2.5 text-sm text-[#1E1612] outline-none focus:border-[#C85A32]"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-[#B42318]/30 bg-[#B42318]/10 px-3 py-2 text-xs font-semibold text-[#B42318]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-full bg-[#C85A32] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#A64422]"
          >
            Sign In to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};
