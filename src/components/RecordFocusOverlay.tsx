import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  animate,
  type MotionValue,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform
} from 'framer-motion';
import { ArrowUpRight, Disc3, RotateCw, X } from 'lucide-react';
import type { VinylRecord } from '../data/records';
import { PROJECTS } from '../data/projects';
import { soundEngine } from '../utils/soundEngine';

const warmedHeroIds = new Set<string>();
function warmProjectHero(projectId: string) {
  if (warmedHeroIds.has(projectId)) return;
  warmedHeroIds.add(projectId);
  const proj = PROJECTS.find((p) => p.id === projectId);
  const hero = proj?.slides[0];
  if (!hero?.imgSrc) return;
  // Warm ONLY slide 0 so opening an album doesn't flood Chrome GPU memory with 100MB+ RGBA bitmaps
  const img = new Image();
  img.decoding = 'async';
  img.sizes = '(max-width: 1280px) 100vw, 1440px';
  if (hero.imgSrcSet) img.srcset = hero.imgSrcSet;
  img.src = hero.imgSrc;
  if (typeof img.decode === 'function') {
    img.decode().catch(() => {});
  }
}

interface RecordFocusOverlayProps {
  record: VinylRecord | null;
  onClose: () => void;
  onOpenProject: (projectId: string, anchor?: string) => void;
  onPrepareProject: (projectId: string, anchor?: string) => void;
  onStartCrossfade: (projectId: string, anchor?: string) => void;
  onCancelCrossfade: () => void;
  readerReady: boolean;
  transitionProgress: MotionValue<number>;
}

const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SILKY_EASE: [number, number, number, number] = [0.42, 0, 0.2, 1];

export function RecordFocusOverlay({
  record,
  onClose,
  onOpenProject,
  onPrepareProject,
  onStartCrossfade,
  onCancelCrossfade,
  readerReady,
  transitionProgress
}: RecordFocusOverlayProps) {
  const [flipped, setFlipped] = useState(false);
  const [discOut, setDiscOut] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [centering, setCentering] = useState(false);
  const [choreoReady, setChoreoReady] = useState(false);
  const [crossfading, setCrossfading] = useState(false);
  const launchingRef = useRef(false);
  const pendingLaunch = useRef<{ projectId: string; anchor?: string } | null>(null);
  const launchTimers = useRef<number[]>([]);
  const idleSpinAnim = useRef<ReturnType<typeof animate> | null>(null);

  // Phase-locked to App's single 650ms `transitionProgress` (0 -> 1):
  // - Vinyl stays fully visible during [0, 0.15] while hero slide starts appearing behind it
  // - Vinyl fades smoothly from 1 -> 0 across [0.15, 1] while gently scaling 1 -> 1.12
  const vinylCrossfadeOpacity = useTransform(transitionProgress, [0, 0.15, 1], [1, 1, 0]);
  const vinylCrossfadeScale = useTransform(transitionProgress, [0, 1], [1, 1.12]);

  const turn = useMotionValue(0);
  const out = useMotionValue(0.23);
  const sleeveOut = useMotionValue(0.23);
  const discX = useTransform(out, (v) => `${72 * v}%`);
  const jacketX = useTransform(sleeveOut, (v) => `${-69 * v}%`);
  const grab = useRef<null | {
    x: number;
    y: number;
    fraction: number;
    spin: boolean;
    last: number;
    t: number;
    speed: number;
    walk: number;
  }>(null);

  const clearLaunchTimers = useCallback(() => {
    launchTimers.current.forEach(clearTimeout);
    launchTimers.current = [];
    idleSpinAnim.current?.stop();
    idleSpinAnim.current = null;
  }, []);

  const openDisc = (visible: boolean) => {
    setDiscOut(visible);
    if (visible) setFlipped(false);
    const target = visible ? 0.69 : 0.23;
    animate(out, target, { type: 'spring', stiffness: 185, damping: 24 });
    animate(sleeveOut, target, { type: 'spring', stiffness: 185, damping: 24 });
  };

  const spin = (degrees: number) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    animate(turn, turn.get() + degrees, {
      duration: Math.min(3.2, 0.62 + Math.abs(degrees) * 0.0025),
      ease: [0.16, 0.72, 0.26, 1]
    });
  };

  const cardRef = useRef<HTMLDivElement | null>(null);
  const swiped = useRef(false);
  const dragStartX = useRef<number | null>(null);

  // Subtle 3D perspective tilt + moving specular sheen on sleeve
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const smoothX = useSpring(normX, { stiffness: 180, damping: 24 });
  const smoothY = useSpring(normY, { stiffness: 180, damping: 24 });
  const tiltY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const tiltX = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const sheenX = useTransform(smoothX, [-0.5, 0.5], [15, 85]);
  const sheenY = useTransform(smoothY, [-0.5, 0.5], [15, 85]);
  const sheenBg = useMotionTemplate`radial-gradient(420px circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.22), transparent 62%)`;

  useEffect(() => {
    clearLaunchTimers();
    if (pendingLaunch.current || launchingRef.current) {
      pendingLaunch.current = null;
      launchingRef.current = false;
      onCancelCrossfade();
    }
    setLaunching(false);
    setCentering(false);
    setChoreoReady(false);
    setCrossfading(false);

    if (!record) return;
    // Start preloading & decoding hero slides the moment the album opens (extra 1–3s head-start over slow CDN!)
    warmProjectHero(record.id);

    setFlipped(false);
    setDiscOut(false);
    turn.jump(0);
    out.jump(0.23);
    sleeveOut.jump(0.23);
    grab.current = null;
    normX.set(0);
    normY.set(0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearLaunchTimers();
        if (pendingLaunch.current || launchingRef.current) {
          pendingLaunch.current = null;
          launchingRef.current = false;
          onCancelCrossfade();
        }
        soundEngine.playShelfThud();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearLaunchTimers();
      window.removeEventListener('keydown', onKey);
    };
  }, [record, onClose, onCancelCrossfade, normX, normY, turn, out, sleeveOut, clearLaunchTimers]);

  // If slow network hasn't decoded hero yet after vinyl centers, keep it gently rotating so it NEVER looks frozen!
  useEffect(() => {
    if (!launching || !choreoReady || readerReady || crossfading) return;
    idleSpinAnim.current?.stop();
    const startDeg = turn.get();
    idleSpinAnim.current = animate(turn, startDeg + 360, {
      duration: 3.6,
      ease: 'linear',
      repeat: Infinity
    });
    return () => {
      idleSpinAnim.current?.stop();
      idleSpinAnim.current = null;
    };
  }, [launching, choreoReady, readerReady, crossfading, turn]);

  // Fire the single shared 650ms timeline ONLY once BOTH vinyl centering AND CaseStudyReader hero decode are ready!
  useEffect(() => {
    if (!launching || !choreoReady || !readerReady || crossfading || !pendingLaunch.current) return;

    const { projectId, anchor } = pendingLaunch.current;
    pendingLaunch.current = null;
    idleSpinAnim.current?.stop();
    idleSpinAnim.current = null;
    setCrossfading(true);
    onStartCrossfade(projectId, anchor);

    // Keep vinyl slowly gliding through the entire 650ms dissolve so motion never freezes
    animate(turn, turn.get() + 72, {
      duration: 0.68,
      ease: EASE_EXPO
    });
  }, [launching, choreoReady, readerReady, crossfading, onStartCrossfade, turn]);

  const launchProject = useCallback(
    (projectId: string, anchor?: string, pullOutFirst = false) => {
      if (launching) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        onClose();
        onOpenProject(projectId, anchor);
        return;
      }

      clearLaunchTimers();
      grab.current = null;
      launchingRef.current = true;
      pendingLaunch.current = { projectId, anchor };
      setLaunching(true);
      setChoreoReady(false);
      setCrossfading(false);
      setFlipped(false);

      // Pre-mount CaseStudyReader at z-50 (between z-45 backdrop and z-60 vinyl) and decode hero slide
      onPrepareProject(projectId, anchor);

      turn.stop();
      out.stop();
      sleeveOut.stop();

      const startOut = out.get();

      // Continuous slow turntable rotation during pull-out & centering
      animate(turn, turn.get() + (pullOutFirst ? 340 : 210), {
        duration: pullOutFirst ? 2.55 : 1.55,
        ease: [0.18, 0.58, 0.36, 1]
      });

      if (pullOutFirst) {
        soundEngine.playPaperSlide();
        soundEngine.playVinylSpin();
        animate(out, [startOut, 0.72, -0.035], {
          times: [0, 0.46, 1],
          duration: 1.76,
          ease: [[0.22, 0.84, 0.36, 1], SILKY_EASE]
        });
        animate(sleeveOut, 0.84, { duration: 1.35, ease: [0.22, 0.84, 0.36, 1] });

        launchTimers.current.push(
          window.setTimeout(() => {
            setCentering(true);
          }, 760)
        );
      } else {
        soundEngine.playVinylSpin();
        setCentering(true);
        animate(out, -0.035, { duration: 0.82, ease: SILKY_EASE });
        animate(sleeveOut, Math.max(sleeveOut.get() + 0.16, 0.42), {
          duration: 0.72,
          ease: EASE_EXPO
        });
      }

      const choreoReadyAt = pullOutFirst ? 1800 : 880;
      launchTimers.current.push(
        window.setTimeout(() => {
          setChoreoReady(true);
        }, choreoReadyAt)
      );

      // Hard anti-freeze watchdog: even if an image never decodes on a flaky connection, force crossfade cleanly!
      launchTimers.current.push(
        window.setTimeout(() => {
          if (!pendingLaunch.current) return;
          const { projectId: pid, anchor: anc } = pendingLaunch.current;
          pendingLaunch.current = null;
          idleSpinAnim.current?.stop();
          idleSpinAnim.current = null;
          setChoreoReady(true);
          setCrossfading(true);
          onStartCrossfade(pid, anc);
          animate(turn, turn.get() + 72, { duration: 0.68, ease: EASE_EXPO });
        }, choreoReadyAt + 750)
      );
    },
    [launching, clearLaunchTimers, onClose, onOpenProject, onPrepareProject, onStartCrossfade, out, sleeveOut, turn]
  );

  const toggleFlip = () => {
    if (launching) return;
    soundEngine.playPaperSlide();
    if (discOut) openDisc(false);
    setFlipped((f) => !f);
  };

  const toggleDisc = () => {
    if (launching) return;
    soundEngine.playPaperSlide();
    if (!discOut) {
      soundEngine.playVinylSpin();
      spin(275);
    }
    openDisc(!discOut);
  };

  const handleVinylClick = () => {
    if (!record || launching) return;
    launchProject(record.id, undefined, !discOut);
  };

  return (
    <AnimatePresence>
      {record && (
        /*
          LAYER 1 (z-[45]): Dark blurred backdrop — sits BELOW CaseStudyReader (z-50) and ABOVE RecordsWall!
          Remains solid opacity=1 throughout the 650ms crossfade so the pegboard wall NEVER peeks back through,
          and never produces any dark/blank dip before CaseStudyReader reaches full opacity!
        */
        <motion.div
          key="lp-backdrop"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={{ duration: 0.28, ease: EASE_EXPO }}
          onClick={() => {
            if (launching) return;
            soundEngine.playShelfThud();
            onClose();
          }}
          className="pointer-events-auto fixed inset-0 z-[45] cursor-default bg-[#090a0d]/88 backdrop-blur-[6px] will-change-[opacity]"
        />
      )}

      {record && (
        /*
          LAYER 2 (z-[60]): Vinyl stage + controls — floats ABOVE CaseStudyReader (z-50) during the 650ms crossfade!
          As transitionProgress runs 0 -> 1:
            - CaseStudyReader (z-50) smoothly rises from opacity 0 -> 1 starting at progress 0
            - Vinyl stage (z-60) holds opacity 1 until progress 0.15, then dissolves 1 -> 0 while scaling 1 -> 1.12
        */
        <motion.div
          key="lp-stage-dialog"
            role="dialog"
            data-focus-lp=""
            data-extended={(discOut && !launching) || undefined}
            aria-modal="true"
            aria-label={`${record.name} 专辑独立展示`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none' }}
            transition={{ duration: 0.24, ease: EASE_EXPO }}
            className="pointer-events-none fixed inset-0 z-[60] flex flex-col items-center justify-center px-4 py-8"
          >
            {/* Close button */}
            <motion.button
              type="button"
              animate={{ opacity: launching ? 0 : 1 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                if (launching) return;
                soundEngine.playShelfThud();
                onClose();
              }}
              aria-label="放回唱片架"
              className={`fixed right-6 top-6 z-30 grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/8 text-white/85 backdrop-blur-md transition hover:bg-white/18 ${
                launching ? 'pointer-events-none' : 'pointer-events-auto'
              }`}
            >
              <X className="h-4 w-4" />
            </motion.button>

            {/* Phase-locked Crossfade Wrapper driven 100% by shared `transitionProgress` (scale 1 -> 1.12, opacity 1 -> 0 from progress 0.15) */}
            <motion.div
              style={{
                opacity: vinylCrossfadeOpacity,
                scale: vinylCrossfadeScale
              }}
              className="flex items-center justify-center will-change-[opacity,transform]"
            >
              {/* Center Record + Sliding Vinyl Disc Stage */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 20 }}
                transition={{ duration: 0.38, ease: EASE_EXPO }}
                onClick={(e) => e.stopPropagation()}
                className={`lp-stage relative flex items-center justify-center ${
                  launching ? 'pointer-events-none' : 'pointer-events-auto'
                }`}
                style={{ perspective: '1300px' }}
              >
                {/* Sliding & Spinnable HD Physical 12" LP Vinyl Disc */}
                <motion.button
                  type="button"
                  onClick={(e) => {
                    if (e.detail === 0) handleVinylClick();
                  }}
                  title="点击黑胶旋转进入项目 · 右拉抽出或沿边缘拨动旋转"
                  aria-label="点击黑胶旋转进入项目详情"
                  onPointerDown={(e) => {
                    if (launching || !e.isPrimary || e.button !== 0) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    turn.stop();
                    out.stop();
                    sleeveOut.stop();
                    grab.current = {
                      x: e.clientX,
                      y: e.clientY,
                      fraction: out.get(),
                      spin: false,
                      last: e.clientY,
                      t: e.timeStamp,
                      speed: 0,
                      walk: 0
                    };
                  }}
                  onPointerMove={(e) => {
                    const g = grab.current;
                    if (launching || !g || !e.isPrimary) return;
                    const dx = e.clientX - g.x;
                    const dy = e.clientY - g.y;
                    const distance = Math.hypot(dx, dy);
                    if (g.walk < 12 && distance >= 12) {
                      g.spin = Math.abs(dy) > Math.abs(dx);
                      if (!g.spin) soundEngine.playPaperSlide();
                    }
                    g.walk = Math.max(g.walk, distance);
                    if (g.walk < 12) return;
                    const diameter = e.currentTarget.offsetWidth;
                    if (g.spin) {
                      const degrees = ((e.clientY - g.last) * 135) / diameter;
                      turn.set(turn.get() + degrees);
                      g.speed = 0.34 * g.speed + (0.66 * degrees) / Math.max(6, e.timeStamp - g.t);
                      g.t = e.timeStamp;
                      g.last = e.clientY;
                    } else {
                      const nextOut = Math.max(0.12, Math.min(0.79, g.fraction + (dx * 1.85) / diameter));
                      out.set(nextOut);
                      sleeveOut.set(nextOut);
                    }
                  }}
                  onPointerUp={(e) => {
                    const g = grab.current;
                    if (launching || !g || !e.isPrimary) return;
                    grab.current = null;
                    if (g.walk < 12) {
                      handleVinylClick();
                      return;
                    }
                    if (g.spin) {
                      soundEngine.playVinylSpin();
                      openDisc(discOut);
                      spin(
                        Math.max(-1100, Math.min(1100, g.speed * 620)) *
                          Math.exp(-(e.timeStamp - g.t) / 115)
                      );
                    } else {
                      const extended = out.get() > 0.42;
                      openDisc(extended);
                      if (extended && !discOut) spin(190);
                    }
                  }}
                  onLostPointerCapture={() => {
                    if (grab.current && !launching) {
                      grab.current = null;
                      openDisc(discOut);
                    }
                  }}
                  style={{ x: discX, rotate: turn, touchAction: 'none' }}
                  className="absolute right-0 z-0 aspect-square w-[min(72vw,394px)] cursor-pointer rounded-full shadow-[0_28px_68px_rgba(0,0,0,0.72)]"
                >
                  {/* Ultra-sharp 1024x1024 Physical Micro-Groove LP Vinyl Disc */}
                  <img
                    src={record.vinylSrc}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none h-full w-full rounded-full object-cover"
                  />
                  {/* Center Vinyl Label */}
                  <span
                    className="absolute left-1/2 top-1/2 flex h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-white/20 text-center shadow-inner"
                    style={{ backgroundColor: record.backBg, color: record.backInk }}
                  >
                    <span className="font-mono-tech text-[9.5px] tracking-widest opacity-70">
                      {record.catalogNo}
                    </span>
                    <span className="mt-0.5 text-[11.5px] font-bold">{record.name}</span>
                    <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-[#090a0d] ring-1 ring-white/25" />
                  </span>
                </motion.button>

                {/* 3D Flippable Square 1:1 Album Sleeve (Softly glides left & fades out as vinyl centers) */}
                <motion.div
                  ref={cardRef}
                  animate={
                    centering
                      ? { opacity: 0, scale: 0.92, pointerEvents: 'none' }
                      : { opacity: 1, scale: 1, pointerEvents: 'auto' }
                  }
                  transition={{ duration: 0.72, ease: EASE_EXPO }}
                  onPointerMove={(e) => {
                    if (launching || e.pointerType !== 'mouse' || !cardRef.current) return;
                    const rect = cardRef.current.getBoundingClientRect();
                    normX.set((e.clientX - rect.left) / rect.width - 0.5);
                    normY.set((e.clientY - rect.top) / rect.height - 0.5);
                  }}
                  onPointerLeave={() => {
                    normX.set(0);
                    normY.set(0);
                  }}
                  onPointerDown={(e) => {
                    if (launching || !e.isPrimary || e.button !== 0) return;
                    if (!(e.target as Element).closest('button'))
                      e.currentTarget.setPointerCapture(e.pointerId);
                    swiped.current = false;
                    dragStartX.current = e.clientX;
                  }}
                  onPointerUp={(e) => {
                    if (launching) return;
                    if (dragStartX.current !== null) {
                      const dx = e.clientX - dragStartX.current;
                      dragStartX.current = null;
                      if (Math.abs(dx) > 45) {
                        swiped.current = true;
                        toggleFlip();
                      } else if (!flipped && Math.abs(dx) < 18 && record) {
                        launchProject(record.id, undefined, false);
                      }
                    }
                  }}
                  style={{
                    x: jacketX,
                    touchAction: 'pan-y',
                    rotateX: tiltX,
                    rotateY: tiltY,
                    transformStyle: 'preserve-3d'
                  }}
                  className="relative z-10 w-[min(78vw,416px)] select-none"
                >
                  <motion.div
                    animate={{ rotateY: flipped ? 180 : 0 }}
                    transition={{ duration: 0.65, ease: EASE_EXPO }}
                    style={{ transformStyle: 'preserve-3d' }}
                    className="relative aspect-square w-full"
                  >
                    {/* FRONT FACE: 100% Original Uncropped Project Cover */}
                    <div
                      style={{ backfaceVisibility: 'hidden' }}
                      title="点击封面旋转进入项目 · 左右拖动翻面"
                      className="absolute inset-0 cursor-pointer overflow-hidden rounded-[16px] bg-[#141619] shadow-[0_32px_80px_-18px_rgba(0,0,0,0.85)] ring-1 ring-white/15"
                    >
                      <img
                        src={record.coverSrc}
                        alt={record.name}
                        draggable={false}
                        className="h-full w-full object-cover"
                      />
                      {/* Moving laminated paper sheen */}
                      <motion.div
                        aria-hidden="true"
                        style={{ background: sheenBg }}
                        className="pointer-events-none absolute inset-0"
                      />
                    </div>

                    {/* BACK FACE: Album Side-A Tracklist */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                        backgroundColor: record.backBg,
                        color: record.backInk
                      }}
                      inert={!flipped}
                      className="songs absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[16px] p-6 shadow-[0_32px_80px_-18px_rgba(0,0,0,0.85)] ring-1 ring-white/15 sm:p-7"
                    >
                      <div className="flex items-baseline justify-between border-b border-white/12 pb-3">
                        <div>
                          <div
                            className="font-mono-tech text-[11px] font-semibold tracking-[0.18em]"
                            style={{ color: record.accent }}
                          >
                            {record.enTitle}
                          </div>
                          <h3 className="mt-1 text-[20px] font-bold tracking-[-0.02em]">
                            {record.name}
                          </h3>
                        </div>
                        <span className="font-mono-tech text-[11px] opacity-55">
                          {record.catalogNo} · {record.pageCount}P
                        </span>
                      </div>

                      {/* Clickable Tracklist Table */}
                      <div className="my-2 flex-1 divide-y divide-white/10 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {record.tracks.map((track) => (
                          <button
                            key={track.no}
                            type="button"
                            onClick={(e) => {
                              if (e.detail !== 0 && swiped.current) return;
                              launchProject(record.id, track.anchor, false);
                            }}
                            className="group flex w-full cursor-pointer items-center justify-between py-2.5 text-left text-[13.5px] transition hover:pl-1.5"
                          >
                            <span className="flex items-center gap-3.5">
                              <span
                                className="font-mono-tech text-[11.5px] opacity-65 group-hover:opacity-100"
                                style={{ color: record.accent }}
                              >
                                {track.no}
                              </span>
                              <span className="font-medium opacity-90 group-hover:opacity-100">
                                {track.title}
                              </span>
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 opacity-45 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                          </button>
                        ))}
                      </div>

                      <div className="font-mono-tech flex items-center justify-between border-t border-white/12 pt-3 text-[10.5px] tracking-[0.12em] opacity-55">
                        <span>{record.year} / UI &amp; UX DESIGN</span>
                        <span>1YIN RECORDS</span>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Bottom Controls Bar */}
            <motion.div
              animate={launching ? { opacity: 0, y: 8 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className={`lp-controls relative z-10 mt-8 flex flex-col items-center gap-3 text-center ${
                launching ? 'pointer-events-none' : 'pointer-events-auto'
              }`}
            >
              <p className="text-[12px] text-white/52">
                {flipped
                  ? '点击曲目进入对应章节'
                  : discOut
                    ? '点击黑胶进入项目 · 沿边缘上下拨动旋转'
                    : '左右滑动翻面 · 点击黑胶旋出进入项目'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleFlip}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-4 py-2 text-[13px] font-medium text-white backdrop-blur-md transition hover:bg-white/16"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>{flipped ? '翻回封面' : '背面曲目表'}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleDisc}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-4 py-2 text-[13px] font-medium text-white backdrop-blur-md transition hover:bg-white/16"
                >
                  <Disc3 className="h-3.5 w-3.5" style={{ color: record.accent }} />
                  <span>{discOut ? '收回黑胶' : '抽出黑胶'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => launchProject(record.id, undefined, false)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-[13px] font-semibold text-[#090b0a] transition hover:brightness-110"
                  style={{ backgroundColor: record.accent }}
                >
                  <span>查看完整项目</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
      )}
    </AnimatePresence>
  );
}
