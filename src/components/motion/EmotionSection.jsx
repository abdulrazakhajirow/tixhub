import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function EmotionSection() {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Stage 1: Waveform Soundbars Opacity & Scale
  const waveOpacity = useTransform(scrollYProgress, [0.1, 0.35, 0.55], [0.3, 1, 0.1]);
  const waveScale = useTransform(scrollYProgress, [0.1, 0.4], [0.8, 1.2]);
  const waveBlur = useTransform(scrollYProgress, [0.3, 0.55], [0, 12]);

  // Stage 2: Morphing Text Reveal Progress (Clip-path & character opacity)
  const textOpacity = useTransform(scrollYProgress, [0.35, 0.6], [0, 1]);
  const textBlur = useTransform(scrollYProgress, [0.35, 0.6], [16, 0]);
  const textY = useTransform(scrollYProgress, [0.35, 0.6], [40, 0]);
  const clipWidth = useTransform(scrollYProgress, [0.35, 0.65], ['0%', '100%']);

  const filterText = useTransform(textBlur, (v) => `blur(${v}px)`);

  const sentence = "LIVE EMOTION. ZERO SCALPING. 100% ESCROW SECURED.";
  const words = sentence.split(" ");

  return (
    <section
      ref={containerRef}
      className="relative min-h-[160vh] flex flex-col items-center justify-center px-6 sm:px-12 py-24 text-center z-10"
    >
      <div className="sticky top-1/3 max-w-4xl mx-auto space-y-12">
        
        {/* Stage 1: Emotion Waveform Visualization */}
        <motion.div
          style={{
            opacity: waveOpacity,
            scale: waveScale,
            filter: useTransform(waveBlur, (v) => `blur(${v}px)`),
          }}
          className="flex items-center justify-center gap-1.5 h-24 sm:h-32 pointer-events-none"
        >
          {[40, 70, 30, 90, 50, 100, 60, 85, 45, 95, 35, 75, 55, 80, 40].map((h, i) => (
            <motion.div
              key={i}
              animate={{
                height: [`${h * 0.4}%`, `${h}%`, `${h * 0.4}%`],
              }}
              transition={{
                duration: 1.2 + (i % 5) * 0.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="w-1.5 sm:w-2.5 bg-gradient-to-t from-[#10B981] via-[#D7F3F6] to-purple-400 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.5)]"
            />
          ))}
        </motion.div>

        {/* Stage 2 & 3 & 4: Morphing Transition into Readable Text */}
        <motion.div
          style={{
            opacity: textOpacity,
            y: textY,
            filter: filterText,
          }}
          className="space-y-4"
        >
          <span className="text-xs font-mono font-bold text-[#10B981] tracking-widest uppercase block">
            EMOTION TO TEXT MORPH TRANSFORMATION
          </span>

          <motion.div
            style={{
              clipPath: useTransform(clipWidth, (w) => `polygon(0 0, ${w} 0, ${w} 100%, 0 100%)`),
            }}
            className="font-['Space_Grotesk'] text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight max-w-3xl mx-auto"
          >
            {words.map((word, i) => (
              <span key={i} className="inline-block mr-3">
                {word === '100%' || word === 'ESCROW' ? (
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#D7F3F6] italic drop-shadow-[0_0_25px_rgba(16,185,129,0.4)]">
                    {word}{' '}
                  </span>
                ) : (
                  `${word} `
                )}
              </span>
            ))}
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}
