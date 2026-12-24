import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, type MotionValue, useTransform } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  LayoutGrid,
  Maximize2,
  MoveHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  X
} from 'lucide-react';
import type { PortfolioProject, ProjectSlide } from '../data/projects';

interface CaseStudyReaderProps {
  project: PortfolioProject;
  allProjects: PortfolioProject[];
  initialAnchor?: string;
  stage?: 'staging' | 'crossfading' | 'active';
  transitionProgress: MotionValue<number>;
  onFirstSlideReady?: () => void;
  onBack: () => void;
  onSwitchProject: (id: string) => void;
}

/**
 * Truly lazy video: shows tiny WebP poster immediately and ONLY attaches src / loads MP4
 * when within 320px of the viewport — preventing 25MB+ concurrent video downloads on page open!
 */
const SlideVideo = memo(function SlideVideo({
  slide,
  motionPaused
}: {
  slide: ProjectSlide;
  motionPaused: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ioLoad = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          ioLoad.disconnect();
        }
      },
      { rootMargin: '360px 0px' }
    );
    const ioPlay = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px 0px' }
    );
    ioLoad.observe(el);
    ioPlay.observe(el);
    return () => {
      ioLoad.disconnect();
      ioPlay.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !shouldLoad) return;
    if (inView && !motionPaused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [inView, motionPaused, shouldLoad]);

  if (!slide.videoSrc) return null;

  if (slide.videoMode === 'phone-overlay') {
    return (
      <div
        ref={wrapRef}
        className="pointer-events-none absolute overflow-hidden"
        style={{
          left: '72.6268%',
          top: '12.0148%',
          width: '17.166%',
          height: '28.896%',
          borderRadius: '13.6% / 6.24%'
        }}
      >
        <video
          ref={videoRef}
          src={shouldLoad ? slide.videoSrc : undefined}
          poster={slide.videoPoster ?? undefined}
          muted
          loop
          playsInline
          preload={shouldLoad ? 'auto' : 'none'}
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute rounded-full bg-[#080808]"
          style={{ left: '36.6%', width: '27.2%', height: '3.44%', top: '1.55%' }}
        />
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="h-full w-full">
      <video
        ref={videoRef}
        src={shouldLoad ? slide.videoSrc : undefined}
        poster={slide.videoPoster ?? undefined}
        muted
        loop
        playsInline
        preload={shouldLoad ? 'auto' : 'none'}
        className="block h-full w-full object-cover"
      />
    </div>
  );
});

const InlineSliceVideo = memo(function InlineSliceVideo({
  src,
  poster,
  motionPaused
}: {
  src: string;
  poster?: string;
  motionPaused: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ioLoad = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          ioLoad.disconnect();
        }
      },
      { rootMargin: '360px 0px' }
    );
    const ioPlay = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px 0px' }
    );
    ioLoad.observe(el);
    ioPlay.observe(el);
    return () => {
      ioLoad.disconnect();
      ioPlay.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !shouldLoad) return;
    if (inView && !motionPaused) el.play().catch(() => {});
    else el.pause();
  }, [inView, motionPaused, shouldLoad]);

  return (
    <div ref={wrapRef} className="h-full w-full">
      <video
        ref={videoRef}
        src={shouldLoad ? src : undefined}
        poster={poster}
        muted
        loop
        playsInline
        preload={shouldLoad ? 'auto' : 'none'}
        className="block h-full w-full object-cover"
      />
    </div>
  );
});

/**
 * Memoized, compositor-friendly full-width slide:
 * - Preserves 100% original image width & exact uncropped pixels
 * - Uses `content-visibility: auto` so offscreen slides skip layout/paint work completely
 * - Shows tiny thumb instantly as background placeholder while full WebP decodes async
 * - Zero extra text inserted over or between slides
 */
const RailThumbImg = memo(function RailThumbImg({
  src,
  eager,
  cropEdge,
  isCurrent
}: {
  src: string;
  eager: boolean;
  cropEdge: boolean;
  isCurrent: boolean;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [visible, setVisible] = useState(() => src.startsWith('data:'));

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setVisible(true);
    }
  }, [src]);

  return (
    <img
      ref={imgRef}
      src={src}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      style={{
        transform: cropEdge ? 'scale(1.045)' : undefined,
        visibility: visible ? 'visible' : 'hidden'
      }}
      onLoad={() => setVisible(true)}
      onError={() => setVisible(false)}
      className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-200 ${
        isCurrent ? 'opacity-100' : 'opacity-65 group-hover:opacity-95'
      }`}
    />
  );
});

const CaseSlide = memo(function CaseSlide({
  slide,
  active,
  isTargetSlide,
  motionPaused,
  registerRef,
  onTargetReady,
  onZoom
}: {
  slide: ProjectSlide;
  active: boolean;
  isTargetSlide: boolean;
  motionPaused: boolean;
  registerRef: (id: string, el: HTMLElement | null) => void;
  onTargetReady?: () => void;
  onZoom: (slide: ProjectSlide) => void;
}) {
  const section = useRef<HTMLElement | null>(null);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!active || isTargetSlide || !section.current) return;
    if (!window.IntersectionObserver) { setNear(true); return; }
    const io = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting),
      { root: section.current.closest('.reader-scroll'), rootMargin: '950px 0px' });
    io.observe(section.current);
    return () => io.disconnect();
  }, [active, isTargetSlide]);
  const showOriginal = isTargetSlide || (active && near);
  useEffect(() => {
    if (!showOriginal) setFailed(false);
  }, [showOriginal, slide.id]);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const notifiedRef = useRef(false);

  const handleDecodeAndNotify = useCallback(() => {
    if (!isTargetSlide || notifiedRef.current) return;
    notifiedRef.current = true;
    const img = imgRef.current;
    if (img && typeof img.decode === 'function') {
      img.decode().catch(() => {}).finally(() => onTargetReady?.());
    } else {
      onTargetReady?.();
    }
  }, [isTargetSlide, onTargetReady]);

  useEffect(() => {
    notifiedRef.current = false;
    if (!isTargetSlide) return;
    if (!slide.imgSrc) {
      const id = requestAnimationFrame(() => onTargetReady?.());
      return () => cancelAnimationFrame(id);
    }
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      handleDecodeAndNotify();
    }
  }, [isTargetSlide, slide.id, slide.imgSrc, handleDecodeAndNotify, onTargetReady]);

  return (
    <section
      data-slide-id={slide.id}
      ref={(el) => { section.current = el; registerRef(slide.id, el); }}
      className="relative w-full"
    >
      <div
        style={{
          aspectRatio: slide.compositeSlices ? undefined : slide.aspectRatio,
          background: showOriginal && slide.thumb ? 'center / contain no-repeat url("' + slide.thumb + '")' : undefined
        }}
        className="group relative w-full bg-[#0e1110]"
      >
        {slide.compositeSlices ? (
          <div className="flex w-full flex-col">
            {slide.compositeSlices.map((slice, idx) => (
              <div key={idx} style={{ aspectRatio: slice.aspectRatio }} className="w-full">
                {slice.type === 'video' ? (
                  <InlineSliceVideo
                    src={slice.src}
                    poster={slice.poster}
                    motionPaused={motionPaused}
                  />
                ) : (
                  <img
                    src={slice.src}
                    alt={`${slide.title} ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                    className="block h-full w-full object-contain"
                  />
                )}
              </div>
            ))}
          </div>
        ) : slide.videoMode === 'full-panel' && slide.videoSrc ? (
          <SlideVideo slide={slide} motionPaused={motionPaused} />
        ) : (
          <>
            {slide.imgSrc && (
              <img
                ref={isTargetSlide ? imgRef : undefined}
                src={showOriginal ? (failed ? slide.thumb : slide.imgSrc) : undefined}
                alt={slide.title}
                style={{visibility: showOriginal ? 'visible' : 'hidden'}}
                loading={showOriginal ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={isTargetSlide ? 'high' : 'low'}
                onLoad={isTargetSlide ? handleDecodeAndNotify : undefined}
                onError={() => { setFailed(true); if (isTargetSlide) onTargetReady?.(); }}
                className="block h-full w-full object-contain"
              />
            )}
            {slide.videoMode === 'phone-overlay' && (
              <SlideVideo slide={slide} motionPaused={motionPaused} />
            )}

            {/* Discreet icon-only zoom trigger on hover (zero text over artwork) */}
            {slide.imgSrc && (
              <button
                type="button"
                onClick={() => onZoom(slide)}
                title="放大查看原图"
                aria-label="放大查看原图"
                className="absolute right-4 top-4 z-10 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-white/18 bg-black/50 text-white/90 opacity-0 backdrop-blur-md transition duration-200 hover:bg-black/80 group-hover:opacity-100"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
});

export function CaseStudyReader({
  project,
  allProjects,
  initialAnchor,
  stage = 'active',
  transitionProgress,
  onFirstSlideReady,
  onBack,
  onSwitchProject
}: CaseStudyReaderProps) {
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const railNavRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressTextRef = useRef<HTMLSpanElement | null>(null);
  const slideRefs = useRef<Record<string, HTMLElement | null>>({});
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const readyNotifiedRef = useRef(false);

  // Single unified opacity driven directly by App's 650ms `transitionProgress`:
  // - Hero slide + dark canvas start appearing immediately from progress = 0 -> 1 by progress = 0.72
  // - Chrome (header, left thumbnail directory, right floating nav) enters delayed at progress = 0.23 (~150ms) -> 0.88
  const readerOpacity = useTransform(transitionProgress, [0, 0.72], [0, 1]);
  const chromeOpacity = useTransform(transitionProgress, [0.23, 0.88], [0, 1]);

  const notifyFirstSlideReady = useCallback(() => {
    if (readyNotifiedRef.current) return;
    readyNotifiedRef.current = true;
    onFirstSlideReady?.();
  }, [onFirstSlideReady]);

  // Safety fallback so a slow/offline image never stalls the crossfade gate beyond the ~1.8s vinyl glide
  useEffect(() => {
    readyNotifiedRef.current = false;
    if (stage !== 'staging') return;
    const fallback = window.setTimeout(() => {
      notifyFirstSlideReady();
    }, 1950);
    return () => clearTimeout(fallback);
  }, [project.id, initialAnchor, stage, notifyFirstSlideReady]);

  const targetSlideId = useMemo(() => {
    if (initialAnchor && project.slides.some((s) => s.id === initialAnchor)) {
      return initialAnchor;
    }
    return project.slides[0]?.id ?? '';
  }, [project.slides, initialAnchor]);

  const [railOpen, setRailOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 900 : true
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [widthMenuOpen, setWidthMenuOpen] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [activeSlideId, setActiveSlideId] = useState(project.slides[0]?.id ?? '');
  const activeSlideIdRef = useRef(activeSlideId);
  activeSlideIdRef.current = activeSlideId;
  const [zoomedSlide, setZoomedSlide] = useState<ProjectSlide | null>(null);
  const [pageWidthPct, setPageWidthPct] = useState<number | null>(() => {
    try {
      const saved = Number(localStorage.getItem('1yin-width-v2'));
      return saved >= 50 && saved <= 100 ? saved : null;
    } catch {
      return null;
    }
  });

  const registerSlideRef = useCallback((id: string, el: HTMLElement | null) => {
    slideRefs.current[id] = el;
  }, []);

  const projectIndex = useMemo(
    () => allProjects.findIndex((p) => p.id === project.id),
    [allProjects, project.id]
  );
  const prevProject = allProjects[(projectIndex - 1 + allProjects.length) % allProjects.length];
  const nextProject = allProjects[(projectIndex + 1) % allProjects.length];
  const hasVideos = useMemo(
    () =>
      project.slides.some(
        (s) => Boolean(s.videoSrc) || Boolean(s.compositeSlices?.some((sl) => sl.type === 'video'))
      ),
    [project.slides]
  );

  const activeSlideIndex = useMemo(() => {
    const idx = project.slides.findIndex((s) => s.id === activeSlideId);
    return idx >= 0 ? idx : 0;
  }, [project.slides, activeSlideId]);

  const activeGroupName = project.slides[activeSlideIndex]?.group ?? '';

  const updateWidth = useCallback((val: number | null) => {
    setPageWidthPct(val);
    try {
      if (val === null) localStorage.removeItem('1yin-width-v2');
      else localStorage.setItem('1yin-width-v2', String(val));
    } catch {
      // ignore
    }
  }, []);

  // Pure native compositor-threaded scrolling + exact deterministic active-slide tracking (works on both short & 4000px+ tall slides!)
  useEffect(() => {
    const wrapper = scrollWrapRef.current;
    if (!wrapper) return;

    wrapper.scrollTop = 0;
    if (progressBarRef.current) progressBarRef.current.style.transform = 'scaleX(0)';
    if (progressTextRef.current) progressTextRef.current.textContent = '0%';
    const firstId = project.slides[0]?.id ?? '';
    activeSlideIdRef.current = firstId;
    setActiveSlideId(firstId);

    const resolveActiveSlide = () => {
      const slides = project.slides;
      if (!slides.length) return;
      const top = wrapper.scrollTop;
      const max = wrapper.scrollHeight - wrapper.clientHeight;
      let nextId = slides[0].id;

      if (top <= 8) {
        nextId = slides[0].id;
      } else if (max > 0 && top >= max - 16) {
        nextId = slides[slides.length - 1].id;
      } else {
        const probeY = top + Math.min(wrapper.clientHeight * 0.32, 260);
        for (let i = 0; i < slides.length; i++) {
          const el = slideRefs.current[slides[i].id];
          if (!el) continue;
          if (el.offsetTop <= probeY) {
            nextId = slides[i].id;
          } else {
            break;
          }
        }
      }

      if (nextId !== activeSlideIdRef.current) {
        activeSlideIdRef.current = nextId;
        setActiveSlideId(nextId);
      }
    };

    let rafPending = false;
    const syncProgress = () => {
      rafPending = false;
      const max = wrapper.scrollHeight - wrapper.clientHeight;
      const p = max > 0 ? Math.max(0, Math.min(1, wrapper.scrollTop / max)) : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }
      if (progressTextRef.current) {
        progressTextRef.current.textContent = `${Math.round(p * 100)}%`;
      }
      resolveActiveSlide();
    };

    const onNativeScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(syncProgress);
      }
    };
    wrapper.addEventListener('scroll', onNativeScroll, { passive: true });

    if (initialAnchor) {
      requestAnimationFrame(() => {
        const target = slideRefs.current[initialAnchor];
        if (target) {
          wrapper.scrollTo({ top: target.offsetTop, behavior: 'auto' });
          syncProgress();
        }
      });
    }

    return () => {
      wrapper.removeEventListener('scroll', onNativeScroll);
    };
  }, [project.id, project.slides, initialAnchor]);

  useEffect(() => {
    const nav = railNavRef.current;
    const tile = tileRefs.current[activeSlideId];
    if (!nav || !tile) return;
    const top = tile.offsetTop;
    const bottom = top + tile.offsetHeight;
    if (top < nav.scrollTop) {
      nav.scrollTop = Math.max(0, top - 16);
    } else if (bottom > nav.scrollTop + nav.clientHeight) {
      nav.scrollTop = bottom - nav.clientHeight + 16;
    }
  }, [activeSlideId]);

  useEffect(() => {
    if (stage !== 'active') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomedSlide) setZoomedSlide(null);
        else if (menuOpen) setMenuOpen(false);
        else if (widthMenuOpen) setWidthMenuOpen(false);
        else onBack();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, zoomedSlide, menuOpen, widthMenuOpen, onBack]);

  const scrollToSlide = (slideId: string) => {
    const wrapper = scrollWrapRef.current;
    const target = slideRefs.current[slideId];
    if (!target || !wrapper) return;
    setActiveSlideId(slideId);
    wrapper.scrollTo({ top: target.offsetTop, behavior: 'smooth' });
    if (window.innerWidth <= 900) setRailOpen(false);
  };

  const scrollToTop = () => {
    scrollWrapRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatNum = (n: number) => String(n).padStart(2, '0');

  const isStaging = stage === 'staging';

  return (
    <motion.div
      style={{ opacity: readerOpacity }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      aria-hidden={isStaging || undefined}
      className={`fixed inset-0 z-50 flex flex-col bg-[#090b0a] text-white will-change-[opacity] ${
        stage !== 'active' ? 'pointer-events-none' : ''
      }`}
    >
      {/* Top Bar (delayed fade-in from progress 0.23 ≈ 150ms on the same MotionValue timeline) */}
      <motion.header
        style={{ opacity: chromeOpacity }}
        className="relative z-30 flex h-[54px] shrink-0 items-center justify-between border-b border-white/10 bg-[#111312]/96 px-4 backdrop-blur-sm will-change-[opacity] sm:px-6"
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-[13px] font-medium text-white/90 transition hover:border-white/25 hover:bg-white/10"
          >
            <LayoutGrid className="h-3.5 w-3.5" style={{ color: project.accent }} />
            <span>返回作品</span>
          </button>

          <button
            type="button"
            onClick={() => setRailOpen((v) => !v)}
            title={railOpen ? '收起缩略图' : '展开缩略图'}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            {railOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </button>
        </div>

        {/* Center Project Dropdown Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-[14px] font-semibold text-white transition hover:bg-white/8"
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: project.accent }} />
            <span>{project.name}</span>
            <ChevronDown
              className={`h-4 w-4 text-white/60 transition-transform duration-200 ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.96 }}
                transition={{ duration: 0.14 }}
                className="absolute left-1/2 top-[calc(100%+8px)] z-50 w-[240px] -translate-x-1/2 rounded-2xl border border-white/14 bg-[#191d1b]/95 p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.55)] backdrop-blur-xl"
              >
                {allProjects.map((item) => {
                  const active = item.id === project.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        if (!active) onSwitchProject(item.id);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-[13.5px] transition ${
                        active
                          ? 'bg-white/10 font-semibold text-white'
                          : 'text-white/75 hover:bg-white/6 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="font-mono-tech text-[11px]"
                          style={{ color: active ? item.accent : 'rgba(255,255,255,0.45)' }}
                        >
                          {item.num}
                        </span>
                        <span>{item.name}</span>
                      </span>
                      <span className="font-mono-tech text-[11px] text-white/40">
                        {item.slideCount}p
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchProject(prevProject.id)}
            title={`上一个：${prevProject.name}`}
            aria-label={`上一个项目：${prevProject.name}`}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/8 text-white/80 transition hover:bg-white/18 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onSwitchProject(nextProject.id)}
            title={`下一个：${nextProject.name}`}
            aria-label={`下一个项目：${nextProject.name}`}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/8 text-white/80 transition hover:bg-white/18 hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Reading Progress Hairline (GPU-only direct DOM transform — zero React re-renders!) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/5">
          <div
            ref={progressBarRef}
            className="h-full origin-left will-change-transform"
            style={{
              transform: 'scaleX(0)',
              backgroundColor: project.accent
            }}
          />
        </div>
      </motion.header>

      {/* Main Reader Area */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {railOpen && (
          <div
            onClick={() => setRailOpen(false)}
            className="fixed inset-0 top-[54px] z-20 bg-black/55 backdrop-blur-[2px] md:hidden"
          />
        )}

        {/* Left Collapsible Thumbnail Rail (delayed fade-in on the same MotionValue timeline) */}
        <motion.aside
          style={{ opacity: chromeOpacity }}
          aria-label="页面缩略图导航"
          className={`z-30 flex h-full shrink-0 flex-col border-r border-white/8 bg-[#101312] transition-all duration-300 will-change-[opacity] max-md:fixed max-md:bottom-0 max-md:left-0 max-md:top-[54px] ${
            railOpen ? 'w-[154px] translate-x-0' : 'w-0 -translate-x-full overflow-hidden border-r-0'
          }`}
        >
          <div className="flex shrink-0 items-center justify-between border-b border-white/8 px-3.5 py-2.5">
            <div className="font-mono-tech text-[12px] text-white/50">
              <strong className="text-[14px] font-semibold text-white">
                {formatNum(activeSlideIndex + 1)}
              </strong>
              <span className="mx-1 text-white/30">/</span>
              {formatNum(project.slideCount)}
            </div>
            <span
              ref={progressTextRef}
              className="font-mono-tech text-[10px] tracking-wider text-white/35"
            >
              0%
            </span>
          </div>

          <nav ref={railNavRef} className="reader-scroll flex-1 overflow-y-auto px-3 py-3">
            {project.slides.map((slide, idx) => {
              const showGroupHeader =
                slide.group && (idx === 0 || project.slides[idx - 1].group !== slide.group);
              const isCurrent = slide.id === activeSlideId;

              return (
                <div key={slide.id}>
                  {showGroupHeader && (
                    <p className="mb-2.5 mt-4 border-t border-white/10 pt-3 text-[11px] font-semibold tracking-wide text-white/75 first:mt-0 first:border-t-0 first:pt-0">
                      {slide.group}
                    </p>
                  )}
                  <button
                    ref={(el) => {
                      tileRefs.current[slide.id] = el;
                    }}
                    type="button"
                    onClick={() => scrollToSlide(slide.id)}
                    className="group mb-3 block w-full cursor-pointer text-left"
                  >
                    <div
                      className="relative w-full max-h-[136px] overflow-hidden rounded-[6px] bg-[#1e2220] transition-colors"
                      style={{
                        aspectRatio: slide.aspectRatio || '16/9',
                        outline: isCurrent
                          ? `2px solid ${project.accent}`
                          : 'none',
                        outlineOffset: '-1px'
                      }}
                    >
                      <RailThumbImg
                        src={slide.thumb}
                        eager={idx < 5 || isCurrent}
                        cropEdge={/^(2\.|3\.02|gold0[45]\.)/.test(slide.imgSrc?.split('/').pop() ?? '')}
                        isCurrent={isCurrent}
                      />
                    </div>
                    <div
                      className="mt-1.5 truncate text-center text-[11px] transition-colors"
                      style={{
                        color: isCurrent ? project.accent : 'rgba(255,255,255,0.52)',
                        fontWeight: isCurrent ? 600 : 400
                      }}
                    >
                      {slide.label}
                    </div>
                  </button>
                </div>
              );
            })}
          </nav>
        </motion.aside>

        {/* Scrollable Case-Study Canvas (Permanent scrollbar + overflow-anchor:none = zero wobble across ALL 6 projects!) */}
        <div
          ref={scrollWrapRef}
          onClick={() => {
            if (menuOpen) setMenuOpen(false);
            if (widthMenuOpen) setWidthMenuOpen(false);
          }}
          className="reader-scroll relative flex-1 touch-pan-y overflow-x-hidden overflow-y-scroll overscroll-x-none bg-[#090b0a] [overflow-anchor:none]"
        >
          <div className="min-h-full overflow-x-clip pb-20">
            <main
              className={`mx-auto ${widthMenuOpen ? 'transition-[width] duration-200' : ''}`}
              style={{
                width: pageWidthPct ? `${pageWidthPct}%` : 'min(100%, 150vh, 1920px)'
              }}
            >
              {project.slides.map((slide) => (
                <CaseSlide
                  key={slide.id}
                  slide={slide}
                  active={stage === 'active'}
                  isTargetSlide={slide.id === targetSlideId}
                  motionPaused={motionPaused}
                  registerRef={registerSlideRef}
                  onTargetReady={notifyFirstSlideReady}
                  onZoom={setZoomedSlide}
                />
              ))}
            </main>

            {/* Next Project Footer CTA */}
            <footer className="mx-auto mt-12 max-w-[960px] px-6">
              <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-white/10 bg-[#121514] p-7 sm:flex-row sm:p-9">
                <div>
                  <div className="font-mono-tech text-[11px] tracking-[0.18em] text-white/45">
                    NEXT PROJECT · {nextProject.num}
                  </div>
                  <div className="mt-1.5 text-[24px] font-bold tracking-[-0.03em] text-white">
                    {nextProject.name}
                  </div>
                  <div className="mt-1 text-[13.5px] text-white/55">{nextProject.platform}</div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onBack}
                    className="cursor-pointer rounded-full border border-white/14 px-4 py-2.5 text-[13.5px] text-white/80 transition hover:border-white/30 hover:text-white"
                  >
                    返回作品
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchProject(nextProject.id)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-[13.5px] font-semibold text-[#0b0d0c] transition hover:brightness-110"
                    style={{ backgroundColor: nextProject.accent }}
                  >
                    <span>下一个项目</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </footer>
          </div>
        </div>

        {/* Right Floating Glass Quick-Nav Pill (delayed fade-in on the same MotionValue timeline) */}
        <motion.nav
          style={{ opacity: chromeOpacity }}
          aria-label="章节快速跳转与阅读控制"
          className="tools-side fixed right-3 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-1 rounded-full border border-white/16 bg-[#0d110f]/84 px-1.5 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-md will-change-[opacity] max-md:bottom-4 max-md:left-1/2 max-md:right-auto max-md:top-auto max-md:-translate-x-1/2 max-md:translate-y-0 max-md:flex-row max-md:px-2.5 max-md:py-1.5"
        >
          {project.groups.map((grp) => {
            if (!grp.firstSlideId) return null;
            const isActive = grp.name === activeGroupName;
            return (
              <button
                key={grp.name}
                type="button"
                onClick={() => scrollToSlide(grp.firstSlideId!)}
                aria-label={grp.name}
                className="group relative grid h-8 w-8 cursor-pointer place-items-center"
              >
                <span
                  className="rounded-full transition-all duration-200"
                  style={{
                    width: isActive ? 9 : 6,
                    height: isActive ? 9 : 6,
                    backgroundColor: isActive ? project.accent : 'rgba(255,255,255,0.52)',
                    boxShadow: isActive ? `0 0 0 4px ${project.accent}35` : 'none'
                  }}
                />
                <span className="pointer-events-none absolute right-[calc(100%+10px)] hidden whitespace-nowrap rounded-lg border border-white/12 bg-[#121614]/95 px-2.5 py-1 text-[12px] font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100 md:block">
                  {grp.name}
                </span>
              </button>
            );
          })}

          <div className="my-1 h-px w-5 bg-white/15 max-md:mx-1 max-md:my-0 max-md:h-5 max-md:w-px" />

          {hasVideos && (
            <button
              type="button"
              onClick={() => setMotionPaused((p) => !p)}
              title={motionPaused ? '恢复动效播放' : '暂停视频动效'}
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/80 transition hover:bg-white/12 hover:text-white"
            >
              {motionPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setWidthMenuOpen((v) => !v);
            }}
            title="调整页面宽度"
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/80 transition hover:bg-white/12 hover:text-white"
            style={{ color: widthMenuOpen ? project.accent : undefined }}
          >
            <MoveHorizontal className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={scrollToTop}
            title="回到顶部"
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/80 transition hover:bg-white/12 hover:text-white"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </motion.nav>

        {/* Width Adjustment Popover */}
        <AnimatePresence>
          {widthMenuOpen && (
            <motion.div
              initial={{ opacity: 0, x: 10, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 8, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="fixed right-16 top-[calc(50%+36px)] z-40 w-[264px] rounded-2xl border border-white/16 bg-[#141816]/95 p-4 text-[13px] shadow-[0_14px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl max-md:bottom-20 max-md:left-1/2 max-md:right-auto max-md:top-auto max-md:-translate-x-1/2"
            >
              <div className="flex items-center justify-between">
                <strong className="font-semibold text-white">阅读宽度</strong>
                <span className="font-mono-tech text-[12px] text-white/60">
                  {pageWidthPct ? `${pageWidthPct}%` : '自动适配'}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-white/6 p-1">
                {[
                  { label: '自动', val: null },
                  { label: '100%', val: 100 },
                  { label: '80%', val: 80 }
                ].map((opt) => {
                  const active = pageWidthPct === opt.val;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => updateWidth(opt.val)}
                      className="cursor-pointer rounded-lg py-1.5 text-[12px] transition"
                      style={{
                        backgroundColor: active ? `${project.accent}28` : 'transparent',
                        color: active ? project.accent : 'rgba(255,255,255,0.72)'
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center gap-2.5">
                <span className="font-mono-tech text-[11px] text-white/45">50%</span>
                <input
                  type="range"
                  min={50}
                  max={100}
                  step={1}
                  value={pageWidthPct ?? 88}
                  onChange={(e) => updateWidth(Number(e.target.value))}
                  style={{ accentColor: project.accent }}
                  className="flex-1 cursor-pointer"
                />
                <span className="font-mono-tech text-[11px] text-white/45">100%</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Fullscreen Image Lightbox Modal */}
      <AnimatePresence>
        {zoomedSlide && zoomedSlide.imgSrc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedSlide(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 backdrop-blur-lg sm:p-8"
          >
            <button
              type="button"
              onClick={() => setZoomedSlide(null)}
              aria-label="关闭原图预览"
              className="fixed right-5 top-5 z-10 grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.img
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2 }}
              src={zoomedSlide.imgSrc}
              alt={zoomedSlide.title}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[92vh] max-w-[94vw] rounded-xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
