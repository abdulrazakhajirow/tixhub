import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';

export default function PhoneMockup({ className = '' }) {
  return (
    <motion.div
      animate={{
        y: [0, -12, 0],
        rotateZ: [-1, 1, -1],
      }}
      transition={{
        duration: 6,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={`relative w-64 sm:w-72 h-[440px] bg-[#030712] rounded-[48px] p-3 border-4 border-slate-700/60 shadow-[0_25px_60px_rgba(0,0,0,0.8)] overflow-hidden select-none will-change-transform ${className}`}
    >
      {/* iPhone Dynamic Island */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-full z-30 flex items-center justify-end px-2">
        <div className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse" />
      </div>

      {/* Screen Inner Display */}
      <div className="w-full h-full bg-[#0B0E14] rounded-[38px] overflow-hidden pt-8 px-3.5 pb-4 flex flex-col justify-between border border-white/10 relative text-white">
        {/* Screen Ambient Glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#10B981]/20 rounded-full blur-2xl pointer-events-none" />

        {/* Header App Bar */}
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 z-10 font-mono">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-lg bg-[#10B981] flex items-center justify-center text-[#0B0E14]">
              <ShieldCheck className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <span className="text-[10px] font-mono font-black tracking-wider text-white">GREEN TICKET</span>
          </div>
          <span className="text-[9px] font-mono bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] px-2 py-0.5 rounded-full font-bold">
            VERIFIED PASS
          </span>
        </div>

        {/* Hero Event Ticket Graphics */}
        <div className="space-y-3 my-auto z-10">
          <div className="relative h-32 rounded-2xl overflow-hidden border border-white/10">
            <img
              src="/PHOTO-2026-07-26-01-36-12.jpg"
              alt="Riyadh Soundstorm"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-transparent to-transparent" />
            <div className="absolute bottom-2 left-2 right-2">
              <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase block">DEC 18, 2026</span>
              <p className="text-xs font-bold text-white leading-tight">Riyadh Soundstorm 2026</p>
            </div>
          </div>

          <div className="bg-white/[0.04] border border-white/10 rounded-xl p-2.5 text-xs font-mono space-y-1">
            <div className="flex justify-between text-slate-400 text-[10px]">
              <span>VENUE</span>
              <span className="text-white font-semibold">Banban Stadium</span>
            </div>
            <div className="flex justify-between text-slate-400 text-[10px]">
              <span>SEAT PASS</span>
              <span className="text-[#10B981] font-bold">VIP Gate 4 • Row 12</span>
            </div>
          </div>
        </div>

        {/* Footer Barcode */}
        <div className="border-t border-white/10 pt-2 flex items-center justify-between font-mono z-10">
          <div>
            <span className="text-[8px] text-slate-500 block uppercase">ESCROW PRICE</span>
            <span className="text-xs font-bold text-[#F59E0B]">1,250 SAR</span>
          </div>
          <div className="flex gap-0.5 h-4 items-center">
            <div className="w-0.5 h-full bg-[#10B981]" />
            <div className="w-1 h-full bg-[#10B981]" />
            <div className="w-0.5 h-full bg-slate-700" />
            <div className="w-1.5 h-full bg-[#10B981]" />
            <div className="w-0.5 h-full bg-[#10B981]" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
