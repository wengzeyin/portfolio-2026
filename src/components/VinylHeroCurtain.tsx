import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const HeroVinyl3D = lazy(() =>
  import('./HeroVinyl3D').then((m) => ({ default: m.HeroVinyl3D }))
);

interface VinylHeroCurtainProps {
  isNight: boolean;
  onEnter: () => void;
}

const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Gallery-Grade 3D Vinyl Opening Curtain (Clean in BOTH Day & Night Modes!):
 * - Real Three.js 3D rotating collector black vinyl LP with Side A (Sunburst) & Side B (Archive) graphic labels
 * - Clean borderless studio backdrop (no noisy dots behind display typography!)
 * - Scrolling down or clicking triggers the 3D vinyl to accelerate & DROP downward -> seamlessly launching the 6-album drop-in on the pegboard wall!
 */
export function VinylHeroCurtain({ isNight, onEnter }: VinylHeroCurtainProps) {
  const [spinBoost, setSpinBoost] = useState(0);
  const [dropping, setDropping] = useState(false);
  const enteredRef = useRef(false);
  const touchStartY = useRef<number | null>(null);

  const triggerDropAndEnter = () => {
    if (enteredRef.current) return;
    enteredRef.current = true;
    setDropping(true);
    soundEngine.playVinylSpin();
    // Let the 3D vinyl drop smoothly downward (~520ms) before handing off cleanly into the pegboard wall's album drop-in!
    window.setTimeout(() => {
      onEnter();
    }, 520);
  };

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 14) {
        e.preventDefault();
        triggerDropAndEnter();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerDropAndEnter();
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchStartY.current === null) return;
      const dy = touchStartY.current - (e.touches[0]?.clientY ?? touchStartY.current);
      if (dy > 30) {
        triggerDropAndEnter();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.section
      key="vinyl-hero-curtain"
      aria-label="1吟的作品集 开场首屏"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: 0.38, ease: EASE_EXPO }
      }}
      onClick={triggerDropAndEnter}
      className="fixed inset-0 z-[45] flex cursor-pointer flex-col justify-between overflow-hidden select-none"
      style={{
        backgroundColor: isNight ? '#0e1013' : '#f4f3ef',
        color: isNight ? '#f4f6f8' : '#14161a'
      }}
    >
      {/* Ultra-Clean Archival Studio Lighting Backdrop (Zero noisy pegboard clutter behind hero text!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? 'radial-gradient(ellipse 52% 50% at 50% 42%, rgba(255, 214, 152, 0.09), rgba(64, 216, 153, 0.04) 44%, rgba(6, 7, 10, 0.55) 100%)'
            : 'radial-gradient(ellipse 56% 52% at 50% 40%, rgba(255, 255, 255, 0.92), rgba(236, 233, 226, 0.45) 58%, rgba(224, 220, 212, 0.35) 100%)'
        }}
      />
      <div
        aria-hidden="true"
        className="grain-overlay pointer-events-none absolute inset-0 opacity-[0.025]"
      />

      {/* Minimal Swiss-Editorial Top Header */}
      <motion.header
        animate={{ opacity: dropping ? 0 : 1, y: dropping ? -12 : 0 }}
        transition={{ duration: 0.32, ease: EASE_EXPO }}
        className="relative z-20 mx-auto flex w-full max-w-[1360px] items-center justify-between px-6 py-5 sm:px-9"
      >
        <div className="flex items-center gap-2.5">
          <span className="brand-mark text-[21px] leading-none">
            1yin<span className="not-italic text-[#40d899]">.</span>
          </span>
          <span
            className="text-[12px] tracking-[0.06em]"
            style={{ color: isNight ? 'rgba(255,255,255,0.46)' : 'rgba(20,22,26,0.5)' }}
          >
            翁泽吟 · UI/UX
          </span>
        </div>

        <span
          className="font-mono-tech hidden text-[11px] tracking-[0.26em] sm:inline"
          style={{ color: isNight ? 'rgba(255,255,255,0.4)' : 'rgba(20,22,26,0.44)' }}
        >
          1YIN RECORDS · EDITION 2026
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerDropAndEnter();
          }}
          className="font-mono-tech cursor-pointer rounded-full border px-3.5 py-1.5 text-[11px] tracking-[0.14em] transition hover:border-[#40d899] hover:text-[#40d899]"
          style={{
            borderColor: isNight ? 'rgba(255,255,255,0.16)' : 'rgba(20,22,26,0.16)',
            color: isNight ? 'rgba(255,255,255,0.74)' : 'rgba(20,22,26,0.74)'
          }}
        >
          ENTER ↗
        </button>
      </motion.header>

      {/* Center Stage: True 3D Rotating Collector Vinyl LP + Clean Separated Editorial Typography */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6">
        {/* True 3D Volumetric WebGL Vinyl LP Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: -12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.75, ease: EASE_EXPO }}
          className="relative h-[clamp(300px,46vh,450px)] w-[min(92vw,580px)]"
        >
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center">
                <img
                  src="assets/hero-vinyl-side-a.webp"
                  alt="1YIN RECORDS 黑胶唱片"
                  className="h-[82%] w-auto animate-spin object-contain [animation-duration:12s]"
                />
              </div>
            }
          >
            <HeroVinyl3D
              isNight={isNight}
              dropping={dropping}
              spinBoost={spinBoost}
              onBoostSpin={() => {
                soundEngine.playVinylSpin();
                setSpinBoost((b) => b + 1);
              }}
            />
          </Suspense>
        </motion.div>

        {/* Clean, Balanced Swiss Editorial Typography (Zero ugly collision in Day OR Night Mode!) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{
            opacity: dropping ? 0 : 1,
            y: dropping ? 26 : 0
          }}
          transition={{ duration: dropping ? 0.32 : 0.72, delay: dropping ? 0 : 0.12, ease: EASE_EXPO }}
          className="relative z-20 mt-2 flex flex-col items-center text-center"
        >
          <h1
            className="text-[clamp(34px,4.4vw,62px)] font-bold leading-[1.12] tracking-[0.04em]"
            style={{ color: isNight ? '#f6f7f9' : '#14161a' }}
          >
            1吟的作品集
          </h1>

          <p
            className="font-mono-tech mt-3 text-[11px] font-medium tracking-[0.24em] sm:text-[12.5px]"
            style={{ color: isNight ? 'rgba(255,255,255,0.48)' : 'rgba(20,22,26,0.52)' }}
          >
            1YIN RECORDS · UI / UX DESIGNER · 06 SELECTED WORKS
          </p>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                triggerDropAndEnter();
              }}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-[13px] font-medium tracking-[0.04em] transition duration-300 hover:scale-[1.03]"
              style={{
                backgroundColor: isNight ? '#f4f6f8' : '#14161a',
                color: isNight ? '#111316' : '#f8f9fa',
                boxShadow: isNight
                  ? '0 10px 28px rgba(0,0,0,0.45)'
                  : '0 10px 24px rgba(20,22,26,0.16)'
              }}
            >
              <span>进入唱片展墙</span>
              <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Minimalist Bottom Scroll Cue */}
      <motion.footer
        animate={{ opacity: dropping ? 0 : 1 }}
        transition={{ duration: 0.25 }}
        className="relative z-20 flex flex-col items-center pb-6 pt-2"
      >
        <span
          className="font-mono-tech text-[10.5px] tracking-[0.22em]"
          style={{ color: isNight ? 'rgba(255,255,255,0.38)' : 'rgba(20,22,26,0.44)' }}
        >
          向下滑动 或 点击进入 · 唱片下落展开
        </span>
        <div
          className="mt-2.5 h-6 w-px overflow-hidden"
          style={{ backgroundColor: isNight ? 'rgba(255,255,255,0.14)' : 'rgba(20,22,26,0.14)' }}
        >
          <motion.div
            animate={{ y: ['-100%', '200%'] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-1/2 w-full bg-[#40d899]"
          />
        </div>
      </motion.footer>
    </motion.section>
  );
}
