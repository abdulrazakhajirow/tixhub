import React from 'react';
import { ShieldCheck, Award, Leaf } from 'lucide-react';

export default function TrustBadges() {
  const badges = [
    {
      icon: ShieldCheck,
      title: 'VERIFIED SELLER SYSTEM',
    },
    {
      icon: Award,
      title: '100% GUARANTEED ESCROW',
    },
    {
      icon: Leaf,
      title: 'ECO-FRIENDLY RESALE',
    },
  ];

  return (
    <div className="mt-8 pt-4 w-full grid grid-cols-3 gap-3">
      {badges.map((badge, idx) => {
        const IconComponent = badge.icon;
        return (
          <div
            key={idx}
            className="flex flex-col items-center text-center gap-2 group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-[#171f33] border border-[#3d4a3d]/40 flex items-center justify-center group-hover:bg-[#10B981]/15 group-hover:border-[#10B981]/50 group-hover:scale-110 transition-all duration-300">
              <IconComponent className="w-5 h-5 text-[#4edea3] group-hover:text-[#10B981] transition-colors" />
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#869585] group-hover:text-[#dae2fd] transition-colors leading-tight">
              {badge.title}
            </span>
          </div>
        );
      })}
    </div>
  );
}
