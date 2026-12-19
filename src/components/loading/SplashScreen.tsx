import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ASSETS } from '../../data/assets.ts';
import { ShinobiLogoMark } from '../shared/ChakraEmblem.tsx';
import { useApp } from '../../context/AppContext.tsx';

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const { preferences } = useApp();
  const [stage, setStage] = useState<number>(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      preferences.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const t = window.setTimeout(onComplete, 450);
      return () => window.clearTimeout(t);
    }

    const timers = [
      window.setTimeout(() => setStage(2), 280),
      window.setTimeout(() => setStage(3), 780),
      window.setTimeout(() => setStage(4), 1450),
      window.setTimeout(() => setStage(5), 2250),
      window.setTimeout(() => setStage(6), 3000),
      window.setTimeout(onComplete, 3450),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [onComplete, preferences.reducedMotion]);

  // Procedural orange & crimson chakra particle drift
  useEffect(() => {
    if (!preferences.backgroundAnimations || preferences.reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vy: 0.4 + Math.random() * 1.1,
      vx: (Math.random() - 0.5) * 0.4,
      r: 1.2 + Math.random() * 2.4,
      color: i % 3 === 0 ? 'rgba(169,29,43,' : 'rgba(244,119,33,',
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [preferences.backgroundAnimations, preferences.reducedMotion]);

  return (
    <AnimatePresence>
      {stage <= 6 && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: stage === 6 ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-[#090A0E] flex flex-col items-center justify-center overflow-hidden px-6"
        >
          {/* Animated Artwork Layer (Stage 4+) */}
          <motion.div
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: stage >= 4 ? 0.42 : 0, scale: stage >= 4 ? 1.0 : 1.08 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 pointer-events-none"
          >
            <img
              src={ASSETS.spotlightNaruto}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-top animate-subtle-breathe"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090A0E] via-[#090A0E]/65 to-[#090A0E]/75" />
          </motion.div>

          {/* Subtle Chakra Particle Field (Stage 2+) */}
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
              stage >= 2 ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Center Emblem & Title (Stage 3+) */}
          <div className="relative z-10 flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.82 }}
              animate={{ opacity: stage >= 3 ? 1 : 0, scale: stage >= 3 ? 1 : 0.82 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <ShinobiLogoMark className="w-16 h-16 mb-4" />
              <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-[0.14em] text-[#F4F4F6]">
                SHINOBIVERSE
              </h1>
              <p className="mt-2 text-xs sm:text-sm tracking-[0.2em] uppercase text-[#989AA6]">
                Hidden Leaf Archive · Global Community
              </p>
            </motion.div>

            {/* Stage 5 Chakra Spinner */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: stage >= 5 ? 1 : 0 }}
              transition={{ duration: 0.4 }}
              className="mt-10 flex flex-col items-center gap-3"
            >
              <div className="relative w-10 h-10">
                <div className="absolute inset-0 rounded-full border-2 border-[#F47721]/25 border-t-[#F47721] animate-chakra-spin" />
                <div className="absolute inset-1.5 rounded-full border-2 border-[#A91D2B]/25 border-b-[#A91D2B] animate-chakra-spin-reverse" />
              </div>
              <span className="text-xs text-[#989AA6] tracking-wide">
                Entering Konohagakure...
              </span>
            </motion.div>
          </div>

          {/* Always-accessible skip control */}
          <button
            type="button"
            onClick={onComplete}
            className="absolute bottom-8 right-6 z-20 px-4 py-2 min-h-[44px] text-xs font-medium text-[#989AA6] hover:text-[#F4F4F6] border border-[#252836] bg-[#111219]/90 rounded-lg transition-colors"
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
