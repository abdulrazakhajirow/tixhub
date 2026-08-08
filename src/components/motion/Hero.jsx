import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import AnimatedText from './AnimatedText';
import PhoneMockup from './PhoneMockup';
import { ShieldCheck, Zap, ArrowDown } from 'lucide-react';

export default function Hero({ onExploreClick, onListClick }) {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.7], [0, -60]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center pt-28 pb-16 px-6 sm:px-12 z-10"
    >
      <motion.div
        style={{ opacity: heroOpacity, y: heroY }}
        className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center"
      >
        {/* Left Headline & Content */}
        <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
          
          {/* Badge Row */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] text-xs font-mono font-black uppercase tracking-widest shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <Zap className="w-3.5 h-3.5 fill-[#10B981]" />
              LIVE EMOTION
            </span>

            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-slate-300 text-xs font-mono font-bold uppercase tracking-widest backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
              100% ESCROW GUARANTEED
            </span>
          </div>

          {/* Main Headline with Apple-Style Text Reveal */}
          <AnimatedText as="h1" className="font-['Space_Grotesk'] text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.05]">
            FEEL THE ENERGY.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] via-[#D7F3F6] to-[#10B981] drop-shadow-[0_0_35px_rgba(16,185,129,0.4)] italic">
              OWN THE MOMENT.
            </span>
          </AnimatedText>

          {/* Subheading */}
          <AnimatedText delay={0.2} as="p" className="text-slate-300 text-base sm:text-xl max-w-2xl mx-auto lg:mx-0 font-medium leading-relaxed">
            The next-generation fan-to-fan resale platform for Saudi Arabia. Verified 100% authentic passes for concerts, matches, and cultural festivals.
          </AnimatedText>

          {/* Action CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2"
          >
            <button
              onClick={onExploreClick}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#10B981] hover:bg-[#059669] text-[#030712] font-extrabold text-base shadow-[0_0_35px_rgba(16,185,129,0.45)] transition-all cursor-pointer flex items-center justify-center gap-2.5 active:scale-95"
            >
              <span>Explore Live Events</span>
              <ArrowDown className="w-5 h-5" />
            </button>

            <button
              onClick={onListClick}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-[#D7F3F6] font-bold text-base backdrop-blur-xl transition-all cursor-pointer flex items-center justify-center gap-2.5 active:scale-95"
            >
              <span>+ List an Extra Pass</span>
            </button>
          </motion.div>
        </div>

        {/* Right Floating Phone Mockup */}
        <div className="lg:col-span-5 flex justify-center">
          <PhoneMockup />
        </div>
      </motion.div>
    </section>
  );
}
