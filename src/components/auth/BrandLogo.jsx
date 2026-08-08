import React from 'react';
import { Leaf } from 'lucide-react';

export default function BrandLogo({ className = '' }) {
  return (
    <div className={`flex items-center gap-3 group cursor-pointer ${className}`}>
      <div className="w-10 h-10 rounded-xl bg-[#1FCB8C]/15 border border-[#1FCB8C]/30 flex items-center justify-center group-hover:scale-105 group-hover:border-[#1FCB8C]/60 transition-all duration-300 shadow-[0_0_15px_rgba(31,203,140,0.2)]">
        <Leaf className="w-5 h-5 text-[#1FCB8C] group-hover:rotate-12 transition-transform duration-300" />
      </div>
      <div className="flex flex-col">
        <span className="font-['Space_Grotesk'] text-xl font-bold text-white tracking-tight group-hover:text-white transition-colors">
          Green Ticket <span className="text-[#1FCB8C]">Hub</span>
        </span>
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest -mt-0.5">
          ECO RESALE PLATFORM
        </span>
      </div>
    </div>
  );
}
