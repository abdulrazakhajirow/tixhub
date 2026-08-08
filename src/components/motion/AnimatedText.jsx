import React from 'react';
import { motion } from 'framer-motion';

export default function AnimatedText({
  children,
  className = '',
  delay = 0,
  as: Component = 'h2'
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 40,
        filter: 'blur(10px)',
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
      }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{
        duration: 0.9,
        delay,
        ease: [0.16, 1, 0.3, 1], // Apple cubic-bezier easing
      }}
      className="will-change-transform"
    >
      <Component className={className}>{children}</Component>
    </motion.div>
  );
}
