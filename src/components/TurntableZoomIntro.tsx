import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { soundEngine } from '../utils/soundEngine';
import { VINYL_RECORDS } from '../data/records';

interface TurntableZoomIntroProps {
  isNight: boolean;
  onStartZoomOut: () => void;
  onFinish: () => void;
}

const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Scene 3: Macro Spinning Vinyl + Tonearm Sweep & Needle Drop + Rapid Camera Zoom-Out!
 * 1. (0.0s -> 1.45s) Full-bleed macro view of a real photographed jet-black vinyl LP spinning smoothly
 *    with `1yin.` collector label at center; brushed-silver tonearm sweeps inward from outer rim to inner grooves
 *    tracking real loading progress (0% -> 100%).
 * 2. (1.45s -> 1.72s) At 100%, stylus performs a crisp tactile micro-drop ("唱针轻落") with shadow contact & subtle glow.
 * 3. (1.72s -> 2.42s) Tonearm retracts cleanly & camera rapidly ZOOMS OUT — the macro vinyl shrinks down into
 *    the top-center album position while the remaining 5 albums fan out symmetrically from behind it!
 */
export function TurntableZoomIntro({
  isNight,
  onStartZoomOut,
  onFinish
}: TurntableZoomIntroProps) {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<'sweeping' | 'dropped' | 'zooming'>('sweeping');

  useEffect(() => {
    const preloadUrls = [
      'assets/hero-vinyl-side-a.webp',
      'assets/prop-lamp-wide-on.webp',
      'assets/prop-lamp-wide-off.webp',
      'assets/prop-shelf-night.webp',
      'assets/prop-shelf-day.webp',
      'assets/prop-keychain.webp',
      'assets/prop-badge.webp',
      'assets/prop-skateboard.webp',
      ...VINYL_RECORDS.map((r) => r.coverSrc)
    ];

    let loaded = 0;
    preloadUrls.forEach((src) => {
      const img = new Image();
      const done = () => {
        loaded += 1;
      };
      img.onload = done;
      img.onerror = done;
      img.src = src;
    });

    let cancelled = false;
    let rafId = 0;
    let dropTimer = 0;
    let endTimer = 0;
    const startTime = performance.now();
    const sweepDuration = 1480; // Calm ~1.5s macro vinyl + tonearm sweep so the viewer clearly appreciates it

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / sweepDuration);
      // Smooth turntable-arm ease-in-out curve
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const assetRatio = loaded / preloadUrls.length;
      const blended = Math.min(100, (eased * 0.8 + assetRatio * 0.2) * 100);
      setProgress((prev) => Math.max(prev, blended));

      if ((t >= 1 && assetRatio >= 0.85) || elapsed >= 2100) {
        setProgress(100);
        setStage('dropped');
        soundEngine.playSwitchClick(true);

        // Hold the crisp stylus-drop beat for 280ms, then trigger rapid Camera Zoom-Out + 5-album fan-out!
        dropTimer = window.setTimeout(() => {
          if (cancelled) return;
          setStage('zooming');
          soundEngine.playPaperSlide();
          onStartZoomOut();

          endTimer = window.setTimeout(() => {
            if (!cancelled) onFinish();
          }, 700);
        }, 280);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      clearTimeout(dropTimer);
      clearTimeout(endTimer);
    };
  }, [onStartZoomOut, onFinish]);

  const handleSkip = () => {
    if (stage === 'zooming') return;
    setProgress(100);
    setStage('zooming');
    onStartZoomOut();
    window.setTimeout(() => onFinish(), 480);
  };

  // Tonearm sweeps cleanly from outer rim (16deg) directly across spinning black grooves to inner groove (36deg)!
  const armAngle = 16 + (progress / 100) * 20;
  const isDropped = stage === 'dropped';
  const isZooming = stage === 'zooming';

  return (
    <motion.div
      key="turntable-zoom-intro"
      aria-label="1YIN RECORDS 唱针落盘开场动画"
      onClick={handleSkip}
      initial={{ opacity: 1 }}
      animate={{ opacity: isZooming ? 0 : 1 }}
      transition={{ duration: 0.62, delay: isZooming ? 0.1 : 0, ease: EASE_EXPO }}
      className="fixed inset-0 z-[45] flex cursor-pointer items-center justify-center overflow-hidden select-none"
      style={{
        backgroundColor: isNight ? '#0e1013' : '#f1f0ec',
        color: isNight ? '#f4f6f8' : '#14161a'
      }}
    >
      {/* Subtle Studio Plinth Ambient Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isNight
            ? 'radial-gradient(ellipse 68% 68% at 50% 50%, rgba(255, 224, 174, 0.09), rgba(8, 9, 12, 0.72) 100%)'
            : 'radial-gradient(ellipse 70% 70% at 50% 50%, rgba(255, 255, 255, 0.9), rgba(212, 208, 200, 0.45) 100%)'
        }}
      />

      {/* Full-Screen Macro Photographed Vinyl LP -> Rapidly Zooms Out Into Top-Center Shelf Slot! */}
      <motion.div
        animate={
          isZooming
            ? {
                scale: 0.19,
                y: '-11.5vh',
                opacity: 0.15
              }
            : {
                scale: 1,
                y: '0vh',
                opacity: 1
              }
        }
        transition={{ duration: 0.68, ease: EASE_EXPO }}
        className="relative flex items-center justify-center will-change-transform"
        style={{
          width: 'min(106vh, 106vw)',
          height: 'min(106vh, 106vw)'
        }}
      >
        {/* Soft turntable platter base shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2%] rounded-full"
          style={{
            boxShadow: isNight
              ? '0 40px 120px rgba(0,0,0,0.92), 0 0 0 1px rgba(255,255,255,0.06)'
              : '0 36px 90px rgba(20,24,32,0.28), 0 0 0 1px rgba(0,0,0,0.08)'
          }}
        />

        {/* Continuously Spinning Real Photographed Audiophile Jet-Black Vinyl Surface */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
          className="relative h-full w-full rounded-full"
        >
          <img
            src="assets/hero-vinyl-side-a.webp"
            alt="1YIN RECORDS 黑胶唱片特写"
            draggable={false}
            className="pointer-events-none h-full w-full rounded-full object-cover"
          />

          {/* Ultra-Crisp Retina Collector Center Label (replaces bitmap center at full-screen macro scale!) */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 flex h-[34.6%] w-[34.6%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-between overflow-hidden rounded-full shadow-[inset_0_0_0_2px_rgba(20,20,22,0.55)]"
            style={{
              background:
                'linear-gradient(180deg, #f0b53f 0%, #f0b53f 49.2%, #18181a 49.2%, #18181a 51.2%, #f5f0e4 51.2%, #f5f0e4 100%)'
            }}
          >
            {/* Upper Amber Arch: Graphic Sunburst + Crisp Brand Mark */}
            <div className="relative flex h-1/2 w-full flex-col items-center justify-end pb-[12%]">
              <svg
                viewBox="0 0 200 100"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[76%] w-full opacity-85"
                aria-hidden="true"
              >
                <path
                  d="M 46 100 A 54 54 0 0 1 154 100"
                  fill="none"
                  stroke="#18181a"
                  strokeWidth="1.6"
                />
                {[20, 38, 56, 74, 90, 106, 124, 142, 160].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  const x2 = 100 - Math.cos(rad) * 54;
                  const y2 = 100 - Math.sin(rad) * 54;
                  return (
                    <line
                      key={deg}
                      x1="100"
                      y1="100"
                      x2={x2}
                      y2={y2}
                      stroke="#18181a"
                      strokeWidth="1.4"
                    />
                  );
                })}
              </svg>
              <span className="font-mono-tech relative z-10 mb-[22%] text-[clamp(10px,1.5vh,14px)] font-bold tracking-[0.26em] text-[#18181a]">
                1YIN RECORDS
              </span>
            </div>

            {/* Lower Archival Cream Half: Unmistakable Retina `1yin.` Signature */}
            <div className="flex h-1/2 w-full flex-col items-center justify-start pt-[11%] text-center">
              <span className="brand-mark text-[clamp(24px,4.2vh,44px)] leading-none text-[#161719]">
                1yin<span className="not-italic text-[#22b877]">.</span>
              </span>
              <span className="font-mono-tech mt-[4%] text-[clamp(8px,1.15vh,11px)] font-semibold tracking-[0.22em] text-[#3a3834]/85">
                PORTFOLIO 2026 · 33⅓ RPM
              </span>
              <span className="mt-[4%] h-2 w-2 rounded-full bg-[#22b877]" />
            </div>

            {/* Center Metallic Spindle Pin */}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 h-[10.5%] w-[10.5%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#18181a] bg-[#0e1013] shadow-inner"
            >
              <span className="absolute inset-[22%] rounded-full bg-gradient-to-br from-[#eef1f5] via-[#a7aeb8] to-[#4e545d]" />
            </span>
          </div>
        </motion.div>

        {/* Fixed Studio Anisotropic Specular Sheen Sweeping Across Spinning Grooves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full opacity-45 mix-blend-screen"
          style={{
            background:
              'conic-gradient(from -24deg, transparent 0deg, rgba(255,248,236,0.34) 22deg, transparent 52deg, transparent 156deg, rgba(255,248,236,0.22) 182deg, transparent 212deg)'
          }}
        />
      </motion.div>

      {/* Sleek Dieter-Rams / Braun Machined Brushed-Silver Turntable Tonearm — anchored relative to disc center so stylus ALWAYS sweeps across the real grooves on every screen width! */}
      <motion.div
        animate={
          isZooming
            ? { x: 180, y: -40, opacity: 0 }
            : { x: 0, y: 0, opacity: 1 }
        }
        transition={{ duration: 0.45, ease: EASE_EXPO }}
        className="pointer-events-none fixed top-[clamp(24px,6vh,68px)] z-20"
        style={{
          left: 'min(calc(50% + 41vh), calc(100vw - 150px))',
          width: 'clamp(140px, 16vh, 200px)',
          height: 'clamp(360px, 60vh, 580px)'
        }}
      >
        {/* Machined Aluminum Gimbal Base & Pivot Hub */}
        <div
          className="absolute right-[14px] top-[12px] flex h-[74px] w-[74px] items-center justify-center rounded-full"
          style={{
            background:
              'radial-gradient(circle at 32% 28%, #f4f6f9 0%, #bfc5ce 48%, #6d737d 100%)',
            boxShadow: isNight
              ? '0 18px 40px rgba(0,0,0,0.85), inset 0 1px 2px rgba(255,255,255,0.85)'
              : '0 16px 34px rgba(20,24,32,0.28), inset 0 1px 2px rgba(255,255,255,0.95)'
          }}
        >
          <div
            className="h-[44px] w-[44px] rounded-full border border-black/20"
            style={{
              background: 'radial-gradient(circle at 35% 30%, #e7ebf0 0%, #8f96a1 65%, #4a4f57 100%)'
            }}
          />
          <span className="absolute h-[12px] w-[12px] rounded-full bg-[#242830] ring-1 ring-white/50" />
        </div>

        {/* Pivoting Brushed-Silver Tonearm Tube + Headshell Cartridge + Stylus Drop */}
        <motion.div
          animate={{
            rotate: armAngle,
            scale: isDropped ? 0.972 : 1,
            y: isDropped ? 4 : 0
          }}
          transition={{
            rotate: { type: 'tween', duration: 0.08, ease: 'linear' },
            scale: { type: 'spring', stiffness: 460, damping: 22 },
            y: { type: 'spring', stiffness: 460, damping: 22 }
          }}
          style={{
            transformOrigin: 'calc(100% - 51px) 49px'
          }}
          className="relative h-full w-full"
        >
          {/* Rear Counterweight Cylinder */}
          <div
            className="absolute right-[40px] top-[-10px] h-[34px] w-[22px] rounded-[4px]"
            style={{
              background: 'linear-gradient(90deg, #686e77 0%, #dde2e8 42%, #8b919b 75%, #4e535c 100%)',
              boxShadow: '0 8px 16px rgba(0,0,0,0.45)'
            }}
          />

          {/* Sleek Machined Metallic Tonearm Rod (Matches Image 1 silver minimalist rod!) */}
          <div
            className="absolute right-[46px] top-[46px] h-[72%] w-[9px] rounded-full"
            style={{
              background: 'linear-gradient(90deg, #747a84 0%, #f2f5f8 38%, #b6bcc6 72%, #595f68 100%)',
              boxShadow: isDropped
                ? '-6px 10px 14px rgba(0,0,0,0.68)'
                : '-16px 26px 26px rgba(0,0,0,0.45)'
            }}
          />

          {/* Angled Aluminum Headshell Cartridge & Stylus Tip */}
          <div
            className="absolute right-[43px] top-[calc(46px+70%)] flex flex-col items-center"
            style={{ transform: 'rotate(16deg)', transformOrigin: '50% 0%' }}
          >
            {/* Cartridge collar */}
            <div
              className="h-[10px] w-[14px] rounded-t-[2px]"
              style={{
                background: 'linear-gradient(90deg, #5e646e, #dce1e8, #5c626c)'
              }}
            />
            {/* Brushed Aluminum Headshell Body */}
            <div
              className="relative flex h-[54px] w-[24px] flex-col items-center justify-between rounded-[4px] py-2"
              style={{
                background:
                  'linear-gradient(90deg, #8b919b 0%, #eef1f5 36%, #c6ccd4 70%, #6d737d 100%)',
                boxShadow: isDropped
                  ? '-4px 8px 12px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.9)'
                  : '-14px 24px 24px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.9)'
              }}
            >
              {/* Tiny side finger lift */}
              <span
                className="absolute -left-[12px] top-[14px] h-[3px] w-[13px] rounded-full"
                style={{
                  background: 'linear-gradient(180deg, #eef1f5, #7e848e)'
                }}
              />
              <span className="h-[2px] w-[12px] rounded-full bg-black/25" />
              {/* Emerald Needle-Drop Contact Indicator */}
              <span
                className="h-[5px] w-[5px] rounded-full transition-all duration-200"
                style={{
                  backgroundColor: isDropped ? '#40d899' : '#2a2e35',
                  boxShadow: isDropped ? '0 0 12px #40d899, 0 0 22px rgba(64,216,153,0.75)' : 'none'
                }}
              />
            </div>

            {/* Subtle Needle-Contact Ripple Pulse on Stylus Drop */}
            {isDropped && (
              <motion.span
                initial={{ scale: 0.4, opacity: 0.9 }}
                animate={{ scale: 2.6, opacity: 0 }}
                transition={{ duration: 0.42, ease: 'easeOut' }}
                className="pointer-events-none absolute -bottom-2 h-6 w-6 rounded-full border border-[#40d899]"
              />
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Ultra-Minimal Corner Editorial Readout (Never blocks the macro vinyl!) */}
      <motion.div
        animate={{ opacity: isZooming ? 0 : 1 }}
        transition={{ duration: 0.28 }}
        className="pointer-events-none fixed left-6 top-6 z-20 flex items-center gap-2.5 sm:left-9 sm:top-7"
      >
        <span className="brand-mark text-[21px] leading-none">
          1yin<span className="not-italic text-[#40d899]">.</span>
        </span>
        <span
          className="text-[12px] tracking-[0.06em]"
          style={{ color: isNight ? 'rgba(255,255,255,0.48)' : 'rgba(20,22,26,0.52)' }}
        >
          翁泽吟 · 作品集 2026
        </span>
      </motion.div>

      <motion.div
        animate={{ opacity: isZooming ? 0 : 1, y: isZooming ? 12 : 0 }}
        transition={{ duration: 0.3 }}
        className="pointer-events-none fixed bottom-6 left-6 z-20 flex items-center gap-4 sm:bottom-8 sm:left-9"
      >
        <span className="font-mono-tech text-[22px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-[#40d899] sm:text-[26px]">
          {String(Math.min(100, Math.round(progress))).padStart(2, '0')}%
        </span>
        <div className="flex flex-col">
          <span
            className="font-mono-tech text-[10.5px] font-medium tracking-[0.22em]"
            style={{ color: isNight ? 'rgba(255,255,255,0.72)' : 'rgba(20,22,26,0.72)' }}
          >
            {isDropped ? 'NEEDLE DROP · PLAYING' : 'CUEING TONEARM'}
          </span>
          <span
            className="mt-0.5 text-[11px]"
            style={{ color: isNight ? 'rgba(255,255,255,0.38)' : 'rgba(20,22,26,0.45)' }}
          >
            {isDropped ? '唱针轻落，镜头拉远展开唱片墙…' : '唱针移入音轨中 · 点击可跳过'}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
