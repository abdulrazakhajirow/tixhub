import React, { useState } from 'react';
import GlobalHeader from '../common/GlobalHeader';
import BrandLogo from '../auth/BrandLogo';
import { CreditCard, Lock, ShieldCheck, Leaf } from 'lucide-react';

export default function CheckoutPage({ onNavigateToMarketplace, onNavigateToAuth, onNavigateToSell }) {
  const [paymentMethod, setPaymentMethod] = useState('card');

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 font-sans flex flex-col justify-between">

      {/* ── TOP NAVBAR ── */}
      <GlobalHeader
        activeTab="marketplace"
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
      />

      {/* ── MAIN CONTENT ── */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-10 lg:px-16 py-12">
        <div className="flex flex-col lg:flex-row gap-12 items-start">

          {/* ──────── LEFT COLUMN: SECURE CHECKOUT FORM ──────── */}
          <div className="flex-1 space-y-8 min-w-0">

            {/* Title */}
            <div>
              <h1 className="font-['Space_Grotesk'] text-3xl font-bold text-white tracking-tight">
                Secure checkout
              </h1>
              <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                Confirm your details and secure your tickets with 100% protection.
              </p>
            </div>

            {/* Express Checkout Method Tabs */}
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white">Express checkout</h2>
              <div className="grid grid-cols-2 gap-4">
                {/* CARD Tab */}
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`flex flex-col items-center justify-center gap-2 py-5 rounded-xl border-2 transition-all cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'border-[#1FCB8C] bg-[#1FCB8C]/10 text-[#1FCB8C]'
                      : 'border-slate-800 bg-[#141B2E] text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <CreditCard className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">CARD</span>
                </button>

                {/* APPLE PAY Tab */}
                <button
                  onClick={() => setPaymentMethod('apple')}
                  className={`flex flex-col items-center justify-center gap-2 py-5 rounded-xl border-2 transition-all cursor-pointer ${
                    paymentMethod === 'apple'
                      ? 'border-[#1FCB8C] bg-[#1FCB8C]/10 text-[#1FCB8C]'
                      : 'border-slate-800 bg-[#141B2E] text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.32c.62-.75 1.04-1.8.92-2.85-.9.04-2 .6-2.64 1.35-.58.67-1.08 1.75-.95 2.78 1.01.08 2.05-.53 2.67-1.28z" />
                  </svg>
                  <span className="text-xs font-bold uppercase tracking-wider">APPLE PAY</span>
                </button>
              </div>
            </div>

            {/* ── CARD Payment Form ── */}
            {paymentMethod === 'card' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1FCB8C] mb-2">
                    CARDHOLDER NAME
                  </label>
                  <input
                    type="text"
                    placeholder="Johnathan Doe"
                    className="w-full px-4 py-3.5 bg-white text-slate-900 placeholder:text-slate-400 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1FCB8C] font-medium text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1FCB8C] mb-2">
                    CARD NUMBER
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="0000 0000 0000 0000"
                      className="w-full px-4 py-3.5 pr-12 bg-white text-slate-900 placeholder:text-slate-400 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1FCB8C] font-medium text-sm"
                    />
                    <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1FCB8C] mb-2">
                      EXPIRY DATE
                    </label>
                    <input
                      type="text"
                      placeholder="MM / YY"
                      className="w-full px-4 py-3.5 bg-white text-slate-900 placeholder:text-slate-400 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1FCB8C] font-medium text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1FCB8C] mb-2">
                      CVV
                    </label>
                    <input
                      type="text"
                      placeholder="123"
                      className="w-full px-4 py-3.5 bg-white text-slate-900 placeholder:text-slate-400 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1FCB8C] font-medium text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── APPLE PAY View ── */}
            {paymentMethod === 'apple' && (
              <div className="space-y-5">
                <div className="bg-[#141B2E] border border-slate-800 rounded-xl p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.32c.62-.75 1.04-1.8.92-2.85-.9.04-2 .6-2.64 1.35-.58.67-1.08 1.75-.95 2.78 1.01.08 2.05-.53 2.67-1.28z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Apple Pay</h4>
                      <p className="text-xs text-slate-400">Fast & secure checkout</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Fast, secure checkout with Apple Pay. Touch ID, Face ID, or passcode will be required to confirm your total of{' '}
                    <span className="font-bold text-[#F2A623] font-mono">605 SAR</span>.
                  </p>
                </div>
                <button className="w-full bg-black hover:bg-slate-900 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer active:scale-[0.98]">
                  <svg className="w-6 h-6 fill-white" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.32c.62-.75 1.04-1.8.92-2.85-.9.04-2 .6-2.64 1.35-.58.67-1.08 1.75-.95 2.78 1.01.08 2.05-.53 2.67-1.28z" />
                  </svg>
                  <span className="text-lg">Pay with Apple Pay</span>
                </button>
              </div>
            )}

            {/* Escrow Protection Card */}
            <div className="border border-[#1FCB8C]/30 bg-[#141B2E] p-5 rounded-xl flex gap-4 items-start">
              <div className="w-10 h-10 rounded-full bg-[#1FCB8C]/20 border border-[#1FCB8C]/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                <ShieldCheck className="w-5 h-5 text-[#1FCB8C]" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">100% Escrow Protection</h4>
                <p className="text-xs text-slate-400 leading-relaxed mt-1">
                  Funds are only released to the seller after successful entry. Your purchase is protected by our guaranteed eco-impact verification.
                </p>
              </div>
            </div>
          </div>

          {/* ──────── RIGHT COLUMN: TICKET ORDER STUB ──────── */}
          <div className="w-full lg:w-[400px] flex-shrink-0">
            <div className="bg-[#F4F6F8] text-slate-900 rounded-3xl overflow-hidden shadow-2xl relative">

              {/* Top Header Image */}
              <div className="relative h-44 overflow-hidden">
                <img
                  src="/PHOTO-2026-07-26-01-36-12.jpg"
                  alt="Summer Beats Festival"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                {/* Verified Badge */}
                <span className="absolute top-4 right-4 bg-[#1FCB8C] text-[#0B1120] text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wide shadow-md">
                  VERIFIED
                </span>
              </div>

              {/* Inner Content */}
              <div className="p-6 space-y-5">
                {/* Section Label & Event Title */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#1FCB8C]">
                    EVENT SELECTION
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1 font-['Space_Grotesk']">
                    Summer Beats Festival
                  </h3>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">DATE</span>
                    <span className="text-sm font-bold text-slate-900">Aug 12, 2026</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">VENUE</span>
                    <span className="text-sm font-bold text-slate-900">Wembley Stadium</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">SECTION</span>
                    <span className="text-sm font-bold text-slate-900">A2</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">SEAT</span>
                    <span className="text-sm font-bold text-slate-900">45</span>
                  </div>
                </div>
              </div>

              {/* Perforated Divider with Side Notches */}
              <div className="relative py-1">
                {/* Left notch */}
                <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#0B1120] rounded-full" />
                {/* Right notch */}
                <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#0B1120] rounded-full" />
                {/* Dashed line */}
                <div className="border-t-2 border-dashed border-slate-300 mx-6" />
              </div>

              {/* Itemization & Total */}
              <div className="px-6 pb-6 pt-3 space-y-5">
                {/* Line Items */}
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600">Ticket price</span>
                    <span className="font-mono font-bold text-[#F2A623]">560 SAR</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600">Service fee</span>
                    <span className="font-mono font-bold text-[#F2A623]">45 SAR</span>
                  </div>
                </div>

                {/* Total */}
                <div className="flex justify-between items-center pt-2">
                  <span className="text-xs text-slate-500 uppercase tracking-widest font-bold">
                    TOTAL AMOUNT
                  </span>
                  <span className="font-mono text-3xl font-bold text-[#F2A623]">
                    605 SAR
                  </span>
                </div>

                {/* CTA Button */}
                <button className="w-full py-4 rounded-xl bg-[#1FCB8C] hover:bg-[#1bb87e] text-[#0B1120] font-bold text-sm shadow-lg shadow-[#1FCB8C]/25 transition-all cursor-pointer active:scale-[0.98]">
                  Pay & secure ticket
                </button>

                {/* Carbon Offset Subtext */}
                <div className="flex items-center justify-center gap-1.5 pt-1">
                  <Leaf className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                    100% CARBON OFFSET PURCHASE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="w-full bg-[#0B1120] border-t border-slate-800/80 mt-auto px-6 sm:px-10 lg:px-16 py-14 text-xs">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Brand */}
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-slate-400 leading-relaxed">
              Reliably energetic ticketing. Empowering fans and the planet.
            </p>
          </div>

          {/* Platform */}
          <div className="space-y-3">
            <h5 className="font-bold uppercase tracking-widest text-[#1FCB8C]">Platform</h5>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#guarantee" className="hover:text-white transition-colors">Buyer guarantee</a></li>
              <li><a href="#seller" className="hover:text-white transition-colors">Seller hub</a></li>
              <li><a href="#help" className="hover:text-white transition-colors">Help center</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-3">
            <h5 className="font-bold uppercase tracking-widest text-[#1FCB8C]">Legal</h5>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#terms" className="hover:text-white transition-colors">Terms of service</a></li>
              <li><a href="#privacy" className="hover:text-white transition-colors">Privacy policy</a></li>
              <li><a href="#eco" className="hover:text-white transition-colors">Eco-impact</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-3">
            <h5 className="font-bold uppercase tracking-widest text-[#1FCB8C]">Newsletter</h5>
            <form onSubmit={(e) => e.preventDefault()} className="flex gap-0">
              <input
                type="email"
                placeholder="Your email"
                className="flex-1 px-4 py-2.5 bg-[#141B2E] border border-slate-800 border-r-0 rounded-l-xl text-white text-sm outline-none focus:border-[#1FCB8C] placeholder:text-slate-500 transition-colors"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#1FCB8C] hover:bg-[#1bb87e] text-[#0B1120] font-bold rounded-r-xl transition-all cursor-pointer text-lg"
              >
                →
              </button>
            </form>
          </div>
        </div>

        <div className="max-w-6xl mx-auto border-t border-slate-800/80 mt-10 pt-6 text-center text-slate-500 text-[11px] font-mono">
          © 2026 Green Ticket Hub. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
