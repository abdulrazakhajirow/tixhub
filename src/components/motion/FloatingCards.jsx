import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import AnimatedText from './AnimatedText';
import { CheckCircle2, Sparkles } from 'lucide-react';

function SingleFloatingCard({ card, index, scrollYProgress }) {
  // Parallax multipliers for depth: 0.8x, 1.0x, 1.2x
  const parallaxMultiplier = card.speed || 1.0;

  // Transform specs matching prompt:
  // translateY: -300px -> 0px
  // opacity: 0 -> 1
  // scale: 0.92 -> 1
  // blur: 15px -> 0px
  const startOffset = 0.1 + index * 0.12;
  const endOffset = startOffset + 0.25;

  const y = useTransform(
    scrollYProgress,
    [startOffset, endOffset],
    [-300 * parallaxMultiplier, 0]
  );

  const opacity = useTransform(
    scrollYProgress,
    [startOffset, endOffset - 0.05],
    [0, 1]
  );

  const scale = useTransform(
    scrollYProgress,
    [startOffset, endOffset],
    [0.92, 1]
  );

  const blurValue = useTransform(
    scrollYProgress,
    [startOffset, endOffset],
    [15, 0]
  );

  const filter = useTransform(blurValue, (v) => `blur(${v}px)`);

  return (
    <motion.div
      style={{
        y,
        opacity,
        scale,
        filter,
      }}
      className="will-change-transform sticky top-28 mb-12 sm:mb-16 w-full max-w-4xl mx-auto"
    >
      <div
        className={`bg-gradient-to-r ${card.bgGradient} ${card.borderColor} border rounded-[32px] p-6 sm:p-10 shadow-[0_25px_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl flex flex-col md:flex-row items-center justify-between gap-8 group`}
      >
        {/* Card Left Text */}
        <div className="space-y-4 max-w-lg text-left">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span
              className="px-3 py-1 rounded-full font-black uppercase tracking-widest border"
              style={{
                borderColor: `${card.accentColor}40`,
                backgroundColor: `${card.accentColor}15`,
                color: card.accentColor,
              }}
            >
              {card.badge}
            </span>
            <span className="text-slate-400 font-bold uppercase tracking-wider">
              GREEN TICKET VERIFIED
            </span>
          </div>

          <h3 className="font-['Space_Grotesk'] text-2xl sm:text-4xl font-black text-white tracking-tight">
            {card.title}
          </h3>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-medium">
            {card.subtitle}
          </p>

          <div
            className="pt-1 flex items-center gap-2 text-xs sm:text-sm font-mono font-bold"
            style={{ color: card.accentColor }}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{card.featureBullet}</span>
          </div>
        </div>

        {/* Card Right Mockup Visual */}
        <div className="shrink-0 bg-[#030712]/90 border border-white/10 rounded-2xl p-5 w-full md:w-64 space-y-3 font-mono">
          <div className="flex justify-between items-center text-[10px] text-slate-400 pb-2 border-b border-white/10">
            <span>ESCROW STATUS</span>
            <span className="font-bold" style={{ color: card.accentColor }}>ACTIVE</span>
          </div>

          <div className="space-y-1">
            <p className="text-[10px] text-slate-500 uppercase font-bold">LIVE EVENT PASS</p>
            <p className="text-xs font-bold text-white truncate">{card.eventTitle}</p>
          </div>

          <div className="bg-white/[0.04] rounded-xl p-2.5 flex justify-between items-center text-xs">
            <span className="text-slate-400 text-[10px]">CAPPED PRICE</span>
            <span className="font-mono font-bold text-[#F59E0B]">{card.price}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function FloatingCards() {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const cardsData = [
    {
      id: 1,
      badge: '01. ANTI-SCALPING',
      title: 'Fee Gouging',
      subtitle:
        '80% of fans get priced out by scalper bots. We cap unfair price gouging on secondary sales.',
      featureBullet: 'Fair Resale Price Ceiling Capped Automatically',
      accentColor: '#F59E0B',
      borderColor: 'border-amber-500/40',
      bgGradient: 'from-[#3B280E]/90 via-[#1C1409]/90 to-[#0B0D10]/95',
      speed: 0.8,
      eventTitle: 'Riyadh Soundstorm 2026',
      price: '1,250 SAR',
    },
    {
      id: 2,
      badge: '02. ZERO FRAUD',
      title: 'Fake Tickets & Duplicates',
      subtitle:
        'Barcodes that fail at the gate. Every stub on Green Ticket is instant-verified via Escrow.',
      featureBullet: 'Dynamic Gate Encryption Barcode Pass',
      accentColor: '#A855F7',
      borderColor: 'border-purple-500/40',
      bgGradient: 'from-[#2A183D]/90 via-[#170E24]/90 to-[#0B0D10]/95',
      speed: 1.0,
      eventTitle: 'Al Nassr vs Al Hilal Derby',
      price: '850 SAR',
    },
    {
      id: 3,
      badge: '03. SAFE PAYOUT',
      title: 'Transfer Risk',
      subtitle:
        'Sellers taking payment and ghosting. Funds are held safely in escrow until you enter the venue.',
      featureBullet: '100% Entry Guarantee Vault Protection',
      accentColor: '#10B981',
      borderColor: 'border-[#10B981]/40',
      bgGradient: 'from-[#0B3326]/90 via-[#071F17]/90 to-[#0B0D10]/95',
      speed: 1.2,
      eventTitle: 'Saudi Arabia F1 Grand Prix',
      price: '2,100 SAR',
    },
    {
      id: 4,
      badge: '04. TRANSPARENCY',
      title: 'Hidden Checkout Fees',
      subtitle:
        'Surprise service fees added at checkout. We show 100% transparent pricing from step one.',
      featureBullet: 'Zero Hidden Fees — What You See Is Final',
      accentColor: '#3B82F6',
      borderColor: 'border-blue-500/40',
      bgGradient: 'from-[#0E2840]/90 via-[#081829]/90 to-[#0B0D10]/95',
      speed: 1.0,
      eventTitle: 'Winter at Tantora AlUla',
      price: '1,450 SAR',
    },
  ];

  return (
    <section ref={containerRef} className="relative min-h-[220vh] px-6 sm:px-12 py-20 z-20">
      
      {/* Section Header */}
      <div className="max-w-4xl mx-auto text-center mb-16 space-y-4">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] text-xs font-mono font-extrabold tracking-widest uppercase">
          <Sparkles className="w-3.5 h-3.5" />
          <span>DESCENDING FLOATING PANELS</span>
        </span>

        <AnimatedText className="font-['Space_Grotesk'] text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
          We are eliminating the issues of{' '}
          <span className="text-[#10B981] italic">traditional ticketing.</span>
        </AnimatedText>
        <p className="text-slate-400 text-base sm:text-lg max-w-xl mx-auto font-medium">
          Scroll down to watch our floating glass cards descend from above and stack in real time.
        </p>
      </div>

      {/* Cards Scroll Container */}
      <div className="max-w-5xl mx-auto relative">
        {cardsData.map((card, index) => (
          <SingleFloatingCard
            key={card.id}
            card={card}
            index={index}
            scrollYProgress={scrollYProgress}
          />
        ))}
      </div>
    </section>
  );
}
