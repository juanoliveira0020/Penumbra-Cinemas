import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Movie } from '../../types';
import { Modal } from '../ui/Modal';

const SCENE_MS = 3800;

/** Teaser animado a partir da arte do filme. Troque por um <video> quando houver trailer real. */
export function TrailerModal({ movie, onClose }: { movie: Movie; onClose: () => void }) {
  const scenes = [
    { image: movie.backdrop, text: movie.tagline, from: { scale: 1.22, x: '-4%' }, to: { scale: 1.06, x: '0%' } },
    { image: movie.poster, text: `Um filme de ${movie.director}`, from: { scale: 1.3, x: '0%' }, to: { scale: 1.55, x: '3%' } },
    { image: movie.backdrop, text: movie.title, from: { scale: 1.02, x: '0%' }, to: { scale: 1.18, x: '-3%' } },
  ];
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const done = index >= scenes.length - 1 && !playing;
  const scene = scenes[Math.min(index, scenes.length - 1)]!;

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      if (index < scenes.length - 1) setIndex(index + 1);
      else setPlaying(false);
    }, SCENE_MS);
    return () => window.clearTimeout(id);
  }, [index, playing, scenes.length]);

  const toggle = () => {
    if (done) setIndex(0);
    setPlaying(!playing);
  };

  return (
    <Modal title={`Teaser de ${movie.title}`} onClose={onClose} wide>
      <div className="trailer">
        <AnimatePresence initial={false}>
          <motion.img
            key={index}
            src={scene.image}
            alt=""
            initial={{ opacity: 0, ...scene.from }}
            animate={{ opacity: 1, ...scene.to }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.8 }, default: { duration: SCENE_MS / 1000 + 0.8, ease: 'linear' } }}
          />
        </AnimatePresence>
        <p key={`t${index}`} className="trailer__line">
          {scene.text}
        </p>
      </div>
      <div className="trailer__bar">
        <button type="button" className="icon-btn" onClick={toggle} aria-label={done ? 'Rever' : playing ? 'Pausar' : 'Reproduzir'}>
          {done ? <RotateCcw size={18} aria-hidden /> : playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
        </button>
        <div className="trailer__progress" aria-hidden>
          {scenes.map((_, i) => (
            <span key={i} className={i < index || done ? 'is-done' : i === index ? (playing ? 'is-now' : 'is-now is-paused') : ''} />
          ))}
        </div>
        <small>Teaser demonstrativo, sem áudio</small>
      </div>
    </Modal>
  );
}
