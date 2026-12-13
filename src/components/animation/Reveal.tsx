import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

/** Revelação em máscara: a imagem "acende" de baixo para cima ao entrar na tela. */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ clipPath: 'inset(14% 0% 0% 0%)', opacity: 0.25 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 1.1, ease: [0.2, 0.7, 0.1, 1] }}
    >
      {children}
    </motion.div>
  );
}
