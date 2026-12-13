import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { Suspense, useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { useProfile } from '../../store/profileStore';
import { ErrorBoundary } from '../../app/ErrorBoundary';
import { Loading, Toasts } from '../ui/Feedback';
import { Navbar } from '../navigation/Navbar';
import { Footer } from './Footer';

/** Cada rota entra como uma nova "cena": uma cortina sobe e o conteúdo aparece. */
export function Layout({ children }: { children: (location: ReturnType<typeof useLocation>) => ReactNode }) {
  const location = useLocation();
  const reducedByUser = useProfile((s) => s.reducedMotion);
  const reducedBySystem = useReducedMotion();
  const reduced = reducedByUser || Boolean(reducedBySystem);
  const inFlow = location.pathname.startsWith('/comprar');

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduced);
  }, [reduced]);

  return (
    <MotionConfig reducedMotion={reducedByUser ? 'always' : 'user'}>
      <a
        href="#conteudo"
        className="skip"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('conteudo')?.focus();
        }}
      >
        Pular para o conteúdo
      </a>
      <Navbar />
      {!reduced && (
        <motion.div
          key={location.pathname}
          className="curtain"
          aria-hidden
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.18, 1] }}
        />
      )}
      <main id="conteudo" tabIndex={-1}>
        <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo(0, 0)}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.28 }}
          >
            <ErrorBoundary>
              <Suspense fallback={<div className="wrap page-loading"><Loading /></div>}>{children(location)}</Suspense>
            </ErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </main>
      {!inFlow && <Footer />}
      <Toasts />
    </MotionConfig>
  );
}
