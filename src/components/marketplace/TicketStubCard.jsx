import React from 'react';
import { MapPin, QrCode } from 'lucide-react';

export default function TicketStubCard({ card, onClick }) {
  const { image, category, title, venue, badge, badgeColor, priceLabel, price, date, stubId } = card;

  return (
    <div
      onClick={onClick}
      className="group relative bg-[#141B2E] border border-slate-800 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between cursor-pointer hover:border-[#1FCB8C]/60 shadow-lg hover:shadow-xl hover:shadow-[#1FCB8C]/10"
    >
      {/* Top Image Section */}
      <div className="relative h-48 w-full overflow-hidden rounded-t-2xl">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141B2E] via-[#141B2E]/30 to-transparent" />

        {/* Top-Left Pill Badge Overlay */}
        <div className="absolute top-3 left-3">
          <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-extrabold tracking-wider uppercase shadow-sm ${badgeColor}`}>
            {badge}
          </span>
        </div>
      </div>

      {/* Main Content Layout with Right Ticket Stub */}
      <div className="p-5 flex justify-between gap-3 relative flex-1">
        {/* Left Event Info Area */}
        <div className="flex-1 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">
              {category}
            </span>
            <h3 className="font-['Space_Grotesk'] text-lg font-bold text-white group-hover:text-[#1FCB8C] transition-colors leading-snug">
              {title}
            </h3>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2">
              <MapPin className="w-3.5 h-3.5 text-[#1FCB8C] shrink-0" />
              <span className="truncate">{venue}</span>
            </div>
          </div>

          {/* Pricing & Date Bar */}
          <div className="pt-3 border-t border-slate-800/80 flex justify-between items-end">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-0.5">
                {priceLabel}
              </span>
              <span className="font-mono text-xl font-bold text-[#F2A623] tabular-nums">
                {price}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-0.5">
                Date
              </span>
              <span className="font-mono text-xs font-bold text-slate-200">
                {date}
              </span>
            </div>
          </div>
        </div>

        {/* Perforated Stub Tear-Line & Notch Cutouts */}
        <div className="relative flex flex-col justify-center px-1">
          <div className="h-full w-px border-r border-dashed border-slate-700" />
          {/* Top Notch Cutout */}
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#0B1120]" />
          {/* Bottom Notch Cutout */}
          <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#0B1120]" />
        </div>

        {/* Right Ticket Stub Column (QR Code & Vertical Serial) */}
        <div className="w-12 flex flex-col justify-between items-center py-1 shrink-0">
          <div className="[writing-mode:vertical-lr] text-[10px] font-mono text-slate-400 tracking-widest uppercase rotate-180 select-none py-2 opacity-80 group-hover:opacity-100 transition-opacity">
            {stubId || 'GTH-240812-S'}
          </div>
          <div className="mt-auto pt-2">
            <QrCode className="w-7 h-7 text-[#1FCB8C]" />
          </div>
        </div>
      </div>
    </div>
  );
}
