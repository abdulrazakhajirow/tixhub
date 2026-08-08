import React from 'react';
import { motion } from 'framer-motion';

export default function BackgroundGradient() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#030712]">
      {/* Primary Ambient Teal Glow */}
      <motion.div
        animate={{
          x: [0, 60, -40, 0],
          y: [0, -50, 40, 0],
          scale: [1, 1.15, 0.95, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[900px] h-[650px] bg-gradient-to-b from-[#10B981]/20 via-[#0F8B8D]/10 to-transparent rounded-full blur-[160px] opacity-75"
      />

      {/* Secondary Ambient Purple Glow */}
      <motion.div
        animate={{
          x: [0, -80, 50, 0],
          y: [0, 60, -30, 0],
          scale: [0.9, 1.1, 1, 0.9],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute top-[40%] right-[-10%] w-[700px] h-[600px] bg-[#8B5CF6]/10 rounded-full blur-[180px] opacity-60"
      />

      {/* Tertiary Amber Glow */}
      <motion.div
        animate={{
          x: [0, 40, -60, 0],
          y: [0, -40, 50, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute bottom-[-10%] left-[-5%] w-[650px] h-[550px] bg-[#F59E0B]/10 rounded-full blur-[170px] opacity-50"
      />

      {/* Subtle Noise / Grid Texture */}
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.025]" />
    </div>
  );
}
