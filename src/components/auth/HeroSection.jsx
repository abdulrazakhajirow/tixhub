import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';

export default function HeroSection() {
  // Generate random particles for atmospheric effect
  const particles = useMemo(() => {
    return Array.from({ length: 24 }).map((_, i) => ({
      id: i,
      size: Math.random() * 4 + 2,
      left: Math.random() * 100,
      top: Math.random() * 100,
      duration: Math.random() * 10 + 10,
      delay: Math.random() * 5,
      opacity: Math.random() * 0.4 + 0.1,
    }));
  }, []);

  return (
    <section className="hidden md:block md:w-[52%] lg:w-[58%] relative overflow-hidden bg-[#0D1321]">
      {/* Local Background Image with bg-cover bg-center bg-no-repeat */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 transition-transform duration-1000 ease-out"
        style={{
          backgroundImage: "url('/auth-bg.jpg')",
        }}
      />

      {/* Subtle Dark Gradient Overlay for optimal text legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0D1321] via-[#0D1321]/40 to-[#0D1321]/30" />

      {/* Floating Particle Fluff */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute bg-[#10B981] rounded-full blur-[1px] animate-float"
            style={{
              width: `${p.size}px`,
              height: `${p.size}px`,
              left: `${p.left}%`,
              top: `${p.top}%`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              opacity: p.opacity,
            }}
          />
        ))}
      </div>

      {/* Frosted Glass Card Overlay */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg px-8">
        <div className="backdrop-blur-md bg-[#14213D]/60 border border-slate-700/50 p-8 lg:p-10 rounded-3xl text-center space-y-6 shadow-2xl relative overflow-hidden group">
          {/* Subtle Ambient Light Glow within card */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#10B981]/20 rounded-full blur-3xl group-hover:bg-[#10B981]/30 transition-all duration-700 pointer-events-none" />

          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] text-xs font-mono tracking-widest uppercase shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>RESALE REINVENTED</span>
          </div>

          {/* Heading */}
          <h2 className="font-['Space_Grotesk'] text-3xl lg:text-4xl xl:text-5xl font-bold text-[#dae2fd] leading-tight tracking-tight">
            Vibrant Experiences,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#4edea3] italic">
              Sustainably.
            </span>
          </h2>

          {/* Body Description */}
          <p className="text-sm lg:text-base text-[#bccbb9] font-sans leading-relaxed max-w-md mx-auto">
            Secure the best tickets while supporting a greener future for live events. Every transaction reduces paper waste and supports carbon-offset initiatives.
          </p>

          {/* Social Proof Avatar Stack */}
          <div className="flex justify-center items-center gap-4 pt-4 border-t border-slate-700/50">
            <div className="flex -space-x-3">
              <div className="w-9 h-9 rounded-full border-2 border-[#0D1321] bg-[#14213D] flex items-center justify-center text-[#10B981] text-xs font-bold shadow-md">
                JD
              </div>
              <div className="w-9 h-9 rounded-full border-2 border-[#0D1321] bg-[#14213D] flex items-center justify-center text-[#4edea3] text-xs font-bold shadow-md">
                AS
              </div>
              <div className="w-9 h-9 rounded-full border-2 border-[#0D1321] bg-[#14213D] flex items-center justify-center text-[#82abff] text-xs font-bold shadow-md">
                MK
              </div>
              <div className="w-9 h-9 rounded-full border-2 border-[#0D1321] bg-[#10B981] text-[#060e20] flex items-center justify-center text-[10px] font-extrabold shadow-md shadow-[#10B981]/30">
                +50k
              </div>
            </div>
            <p className="text-xs font-medium text-[#dae2fd]/90">
              Joined the eco-movement
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
