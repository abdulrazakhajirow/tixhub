import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function SectionTransition({ children, className = '' }) {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0.3, 1, 1, 0.3]);
  const y = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [60, 0, 0, -60]);

  return (
    <motion.div
      ref={containerRef}
      style={{ opacity, y }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
