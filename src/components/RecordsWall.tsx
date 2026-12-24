import {wallBadge} from './Badge'
import { RailLight } from './RailLight';
import {Charm} from './Charm';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, type MotionValue, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { VINYL_RECORDS, type VinylRecord } from '../data/records';
import { PROJECTS } from '../data/projects';
import { RecordFocusOverlay } from './RecordFocusOverlay';
import { StudioDoorIntro } from './StudioDoorIntro';
import { soundEngine } from '../utils/soundEngine';

interface RecordsWallProps {
  isNight: boolean;
  onToggleNight: () => void;
  onOpenProject: (projectId: string, anchor?: string) => void;
  onPrepareProject: (projectId: string, anchor?: string) => void;
  onStartCrossfade: (projectId: string, anchor?: string) => void;
  onCancelCrossfade: () => void;
  readerReady: boolean;
  transitionProgress: MotionValue<number>;
  onOpenAbout: () => void;
}

const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const visitKey = '1yin.room.v3';
let hasEnteredWall = !!location.hash.match(/^#(work\/|resume|about)/) || matchMedia('(prefers-reduced-motion: reduce)').matches;
try { hasEnteredWall ||= !location.pathname.endsWith('/play.html') && localStorage.getItem(visitKey)==='seen' } catch {}
const prefetchedProjects = new Set<string>();
function prefetchProjectTopSlides(projectId: string) {
  if (prefetchedProjects.has(projectId)) return;
  prefetchedProjects.add(projectId);
  const proj = PROJECTS.find((p) => p.id === projectId);
  if (!proj) return;
  proj.slides.slice(0, 5).forEach((s) => {
    if (s.imgSrc) {
      const img = new Image();
      img.decoding = 'async';
      img.sizes = '100vw';
      if (s.imgSrcSet) img.srcset = s.imgSrcSet;
      img.src = s.imgSrc;
    }
  });
  proj.slides.slice(0, 10).forEach((s) => {
    if (s.thumb) {
      const t = new Image();
      t.decoding = 'async';
      t.src = s.thumb;
    }
  });
}

/**
 * True-color Square 1:1 Album Jacket + 1024px HD Physical LP Vinyl Disc
 * Visible softly through the frosted studio glass door, then settles cleanly into crisp focus as doors open!
 */
function ShelfVinylItem({
  record,
  index,
  isNight,
  isActive,
  onHover,
  onSelect
}: {
  record: VinylRecord;
  index: number;
  isNight: boolean;
  animateIntro?: boolean;
  isActive: boolean;
  onHover: (rec: VinylRecord) => void;
  onSelect: (rec: VinylRecord) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [draggingDisc, setDraggingDisc] = useState(false);

  const discDragX = useMotionValue(0);
  const smoothDragX = useSpring(discDragX, { stiffness: 260, damping: 24 });

  return (
    <motion.div
      data-record-index={index} data-selected={isActive||undefined}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') {
          setHovered(true);
          onHover(record);
        }
      }}
      onPointerLeave={() => {
        setHovered(false);
        discDragX.set(0);
      }}
      className="relative flex items-end justify-center pb-[1px]"
      style={{ perspective: '950px' }}
    >
      <div className="jacket-unit relative w-full max-w-[min(272px,27.2vh)] pr-[36px] sm:pr-[40px]">
        {/* Real HD Physical 12" LP Vinyl Disc Peeking Out Right (Draggable!) */}
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 64 }} dragMomentum={false} dragSnapToOrigin
          dragElastic={0.18}
          onDragStart={() => {
            setDraggingDisc(true);
            soundEngine.playPaperSlide();
          }}
          onDragEnd={(_,info) => {
            if (info.offset.x>33)onSelect(record);
            setDraggingDisc(false);
            discDragX.set(0);
          }}
          style={{ x: smoothDragX }}
          animate={{
            translateX: hovered || draggingDisc ? "21%" : "0%",
            rotate: hovered ? 26 : 0
          }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          title="向右抽出黑胶，拿起专辑"
          className="absolute right-[2px] top-1/2 z-0 aspect-square h-[92%] -translate-y-1/2 cursor-grab rounded-full active:cursor-grabbing"
        >
          <img
            src={record.vinylSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="record-face pointer-events-none h-full w-full rounded-full object-cover transition-[filter] duration-700"
            style={{
              filter: isNight
                ? 'drop-shadow(0 12px 22px rgba(0,0,0,0.74))'
                : 'brightness(1.04) drop-shadow(0 9px 16px rgba(20,24,32,0.26))'
            }}
          />
        </motion.div>

        {/* 100% True-Color Square 1:1 Original Vinyl Jacket */}
        <motion.button
          type="button"
          onClick={() => {
            soundEngine.playPaperSlide();
            onSelect(record);
          }}
          animate={{
            y: hovered ? -12 : 0,
            rotateX: hovered ? 5.5 : 0
          }}
          transition={{ type: 'spring', stiffness: 250, damping: 22 }}
          aria-label={`打开 ${record.name} 专辑`}
          className="group relative z-10 block aspect-square w-full cursor-pointer overflow-hidden rounded-[5px] bg-[#16181c] text-left transition-shadow duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5089ff]"
          style={{
            boxShadow: isNight
              ? hovered
                ? '0 24px 44px -10px rgba(0,0,0,0.82), 0 0 0 1px rgba(255,255,255,0.16)'
                : '0 14px 26px -6px rgba(0,0,0,0.68), 0 0 0 1px rgba(255,255,255,0.09)'
              : hovered
                ? '0 22px 40px -10px rgba(20,24,32,0.26), 0 0 0 1px rgba(0,0,0,0.08)'
                : '0 12px 24px -6px rgba(20,24,32,0.16), 0 0 0 1px rgba(0,0,0,0.06)'
          }}
        >
          <img
            src={record.coverSrc}
            alt={record.name}
            draggable={false}
            className="block h-full w-full object-cover"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] transition-opacity duration-700"
            style={{
              opacity: isNight ? 0.52 : 0.32,
              background: isNight
                ? 'linear-gradient(90deg, transparent, rgba(255,232,196,0.72), transparent)'
                : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.88), transparent)'
            }}
          />

          <span className="foil" aria-hidden="true"/>{isActive && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1.5 left-1.5 h-1.5 w-1.5 rounded-full shadow"
              style={{ backgroundColor: record.accent }}
            />
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}

/**
 * Compact Blank Blonde Maple Mini Skateboard (ZERO text!) — drops in and settles with gentle pendulum sway
 */
function PegboardSkateboard({
  isNight
}: {
  isNight: boolean;
  animateIntro?: boolean;
}) {
  const [tilt, setTilt] = useState(0);

  return (
    <div
      data-hang="board"
      style={{ transformOrigin: '50% 4%' }}
      className="relative flex flex-col items-center select-none"
    >
      <span
        aria-hidden="true"
        className="z-10 -mb-2 h-[8px] w-[8px] rounded-full"
        style={{
          background: isNight
            ? 'radial-gradient(circle at 35% 30%, #dce1e8, #4d525b)'
            : 'radial-gradient(circle at 35% 30%, #f4f6f8, #9298a1)',
          boxShadow: isNight ? '0 4px 8px rgba(0,0,0,0.72)' : '0 3px 6px rgba(20,24,32,0.22)'
        }}
      />
      <motion.div
        animate={{ rotate: tilt + 11 }}
        transition={{
          rotate: { type: 'spring', stiffness: 165, damping: 16 }
        }}
        style={{ transformOrigin: '50% 6%' }}
        drag
        dragConstraints={{ left: -10, right: 10, top: -10, bottom: 10 }}
        dragElastic={0.22}
        dragSnapToOrigin
        onClick={() => {
          soundEngine.playShelfThud();
          setTilt((t) => (t === 0 ? 10 : t === 10 ? -8 : 0));
        }}
        title="原木迷你滑板 · 点击或拖动旋转"
        className="relative flex cursor-grab flex-col items-center select-none active:cursor-grabbing"
      >
        <img
          src="assets/prop-skateboard.webp"
          alt="无字原木迷你滑板"
          draggable={false}
          className="h-[148px] w-auto object-contain transition-[filter] duration-700 xl:h-[168px] 2xl:h-[182px]"
          style={{
            filter: isNight
              ? 'brightness(0.9) drop-shadow(0 16px 22px rgba(0,0,0,0.7))'
              : 'brightness(1.04) saturate(0.95) drop-shadow(0 14px 18px rgba(20,24,32,0.18))'
          }}
        />
      </motion.div>
    </div>
  );
}

/**
 * Shortened Studio Frosted PVC Work Card — shares `layoutId="studio-nfc-badge"` with StudioDoorIntro
 * so after tapping the NFC reader on the right door frame, it physically arcs across the opening doorway
 * and swings gracefully onto this left silver pegboard hanger bar!
 */
function PegboardBadge({
  isNight,
  badgeLanded,
  animateLandingSwing,
  onClick
}: {
  isNight: boolean;
  badgeLanded: boolean;
  animateLandingSwing: boolean;
  onClick: () => void;
}) {
  const [swayTick, setSwayTick] = useState(0);

  return (
    <div className="relative flex flex-col items-center select-none">
      <div
        aria-hidden="true"
        className="relative z-20 -mb-[5px] flex h-[8px] w-[32px] items-center justify-center rounded-full transition-all duration-500"
        style={{
          background: isNight
            ? 'linear-gradient(180deg, #b6bcc6 0%, #686e78 65%, #3d4149 100%)'
            : 'linear-gradient(180deg, #eef0f3 0%, #c6cbd2 65%, #9ca2ab 100%)',
          boxShadow: isNight
            ? '0 4px 10px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.45)'
            : '0 3px 8px rgba(20,24,32,0.2), inset 0 1px 0 rgba(255,255,255,0.95)'
        }}
      />

      {badgeLanded ? (
        <motion.div
          data-hang="badge"
          transition={{ layout: { duration: 0.82, ease: EASE_EXPO } }}
          className="relative z-30"
        >
          <motion.button
            type="button"
            onPointerEnter={() => setSwayTick((n) => n + 1)}
            onClick={() => {
              soundEngine.playPaperSlide();
              onClick();
            }}
            title="翁泽吟工牌 · 点击查看个人介绍与 3D 工牌"
            className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5089ff]"
          >
            <motion.div
              key={swayTick}
              animate={
                swayTick > 0
                  ? { rotate: [0, -3.5, 2.4, -1.1, 0] }
                  : animateLandingSwing
                    ? { rotate: [0, -11.5, 6.2, -3.0, 1.1, 0] }
                    : { rotate: 0 }
              }
              transition={{
                duration: 1.25,
                delay: swayTick === 0 && animateLandingSwing ? 0.56 : 0,
                ease: 'easeOut'
              }}
              style={{ transformOrigin: '50% 0%' }}
            >
              <img
                src={wallBadge}
                alt="翁泽吟 UI/UX 设计师工牌"
                draggable={false}
                className="h-[222px] w-auto object-contain transition-[filter] duration-700 xl:h-[248px] 2xl:h-[266px]"
                style={{
                  filter: isNight
                    ? 'brightness(0.86) contrast(1.04) drop-shadow(0 18px 24px rgba(0,0,0,0.72))'
                    : 'drop-shadow(0 14px 20px rgba(20,24,32,0.16))'
                }}
              />
            </motion.div>
          </motion.button>
        </motion.div>
      ) : (
        /* Invisible layout placeholder while badge is still tapping the NFC door reader */
        <div className="h-[222px] w-[66px] opacity-0 xl:h-[248px] 2xl:h-[266px]" aria-hidden="true" />
      )}
    </div>
  );
}

const categories=['App Design','Mini Program','Mini Program','Web Design','Mini Program','Motion Design'];
let lastSelection=VINYL_RECORDS[0];

export function RecordsWall({
  isNight,
  onToggleNight,
  onOpenProject,
  onPrepareProject,
  onStartCrossfade,
  onCancelCrossfade,
  readerReady,
  transitionProgress,
  onOpenAbout
}: RecordsWallProps) {
  const [activeRecord, setActiveRecord] = useState<VinylRecord>(lastSelection);
  const [focusedRecord, setFocusedRecord] = useState<VinylRecord | null>(null);

  const [browsing,setBrowsing]=useState(false);
  const [picking,setPicking]=useState(-1);
  const delayed=useRef<number[]>([]);
  const wallCenterRef = useRef<HTMLDivElement | null>(null);
  const pointerRafRef = useRef(0);
  const pointerStateRef = useRef<{ x: number; tile: HTMLElement | null }>({ x: 0, tile: null });
  const cancel=useCallback(()=>{delayed.current.forEach(clearTimeout); delayed.current=[];setPicking(-1)},[]);
  useEffect(()=>()=>{delayed.current.forEach(clearTimeout);cancelAnimationFrame(pointerRafRef.current)},[]);
  useEffect(()=>{lastSelection=activeRecord},[activeRecord]);
  const pick=()=>{
    if(delayed.current.length||focusedRecord)return;setBrowsing(false);
    const n=VINYL_RECORDS.indexOf(activeRecord);
    const target=(n+1+Math.floor(Math.random()*5))%6;
    const full=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait=(time:number,fn:()=>void)=>delayed.current.push(window.setTimeout(fn,time));
    if(full)[0,78,158,255,372,518].forEach((t,i)=>wait(t,()=>{
      const slot=(target+1+i)%6;setPicking(slot);
      soundEngine.playRecordSelect(slot);
      if(i===5)soundEngine.playPaperSlide()
    }));
    wait(full?850:0,()=>{
       const r=VINYL_RECORDS[target];setActiveRecord(r);setFocusedRecord(r);prefetchProjectTopSlides(r.id);cancel()
    })
  };
  const closeAlbum=useCallback(()=>setFocusedRecord(null),[]);
  // Play 1yin. STUDIO Architectural Glass Door NFC Check-In on fresh visit / F5 refresh; skip on SPA returns!

  const [doorMounted, setDoorMounted] = useState(() => !hasEnteredWall);
  const [doorUnlocked, setDoorUnlocked] = useState(() => hasEnteredWall);

  // Keep lamp softly illuminated behind the frosted glass in Night Mode so warm studio light refracts through!
  const [ambientLit, setAmbientLit] = useState(isNight);
  const [topRailLit, setTopRailLit] = useState(isNight && hasEnteredWall);
  const [bottomRailLit, setBottomRailLit] = useState(isNight && hasEnteredWall);

  const handleUnlockStart = useCallback(() => {
    hasEnteredWall = true;
    setDoorUnlocked(true);
  }, []);

  const handleDoorsOpened = useCallback(() => {
    hasEnteredWall = true;
    setDoorUnlocked(true);
    setDoorMounted(false);
    try { localStorage.setItem(visitKey,'seen') } catch {}
  }, []);

  // Trigger sequential under-shelf LED illumination as studio glass doors glide open
  useEffect(() => {
    if (isNight) {
      setAmbientLit(true);
      if (!doorUnlocked) return;
      const t2 = window.setTimeout(() => setTopRailLit(true), 240);
      const t3 = window.setTimeout(() => setBottomRailLit(true), 520);
      return () => {
        clearTimeout(t2);
        clearTimeout(t3);
      };
    }
    setBottomRailLit(false);
    setTopRailLit(false);
    setAmbientLit(false);
  }, [isNight, doorUnlocked]);

  const indexOfRecord=VINYL_RECORDS.indexOf(activeRecord);
  const browse=(i:number)=>{
    if(doorMounted||picking!==-1||focusedRecord)return;
    const r=VINYL_RECORDS[i];
    if(!r)return;
    if(r!==activeRecord)soundEngine.playRecordSelect(i);
    setBrowsing(true);setActiveRecord(r);prefetchProjectTopSlides(r.id)
  };
  useEffect(()=>{
    if(doorMounted||focusedRecord||picking!==-1)return;
    const keys=(e:KeyboardEvent)=>{
      if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('[aria-modal="true"]'))return;
      if(e.target instanceof HTMLInputElement)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();browse((indexOfRecord+(e.key==='ArrowLeft'?5:1))%6)
      }else if(e.key==='Enter'&&browsing&&e.target===document.body){
        e.preventDefault();setFocusedRecord(activeRecord)
      }
    };
    window.addEventListener('keydown',keys);return ()=>window.removeEventListener('keydown',keys)
  },[doorMounted,focusedRecord,picking,indexOfRecord,browsing]);
  const handleHoverRecord = useCallback((rec: VinylRecord) => {
    setActiveRecord((prev) => {
      if (prev.id !== rec.id) {
        const idx = VINYL_RECORDS.findIndex((r) => r.id === rec.id);
        soundEngine.playRecordSelect(idx >= 0 ? idx : 0);
      }
      return rec;
    });
    prefetchProjectTopSlides(rec.id);
  }, []);

  const handleToggleLamp = () => {
    soundEngine.playSwitchClick(!isNight);
    onToggleNight();
  };

  const topRow = VINYL_RECORDS.slice(0, 3);
  const bottomRow = VINYL_RECORDS.slice(3, 6);

  return (
    <LayoutGroup>
      <div
        data-gallery="" data-browsing={browsing||undefined} data-dark={isNight||undefined}
        onPointerMove={e=>{
         if(e.pointerType!=='mouse'||doorMounted||focusedRecord)return;
         pointerStateRef.current.x = e.clientX;
         pointerStateRef.current.tile = (e.target as HTMLElement).closest<HTMLElement>('.jacket-unit');
         if(pointerRafRef.current) return;
         pointerRafRef.current = requestAnimationFrame(() => {
           pointerRafRef.current = 0;
           const { x, tile } = pointerStateRef.current;
           const pct = (100 * x) / innerWidth;
           if (wallCenterRef.current) {
             wallCenterRef.current.style.setProperty('--mx', pct + '%');
             wallCenterRef.current.style.setProperty('--sheen', (34 + 0.32 * pct) + '%');
           }
           if (tile) {
             const rect = tile.getBoundingClientRect();
             tile.style.setProperty('--spot', (100 * (x - rect.left)) / rect.width + '%');
           }
         });
        }} data-entrance={doorMounted || undefined} className="relative flex min-h-[100svh] flex-col justify-between overflow-x-hidden transition-colors duration-700"
        style={{
          backgroundColor: isNight ? '#111622' : '#e5e5e3',
          color: isNight ? '#edf2fc' : '#191714'
        }}
      >
        {/* 1yin. STUDIO Architectural Glass Door + NFC Badge Check-In Overlay (Live refracts the real wall behind!) */}
        <AnimatePresence>
          {doorMounted && (
            <StudioDoorIntro
              isNight={isNight}
              onUnlockStart={handleUnlockStart}
              onDoorsOpened={handleDoorsOpened}
            />
          )}
        </AnimatePresence>

        {/* Fine Architectural Micro-Pegboard Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700"
          style={{
            backgroundImage: isNight
              ? 'radial-gradient(circle at 8px 8px, rgba(4, 5, 7, 0.72) 0px, rgba(4, 5, 7, 0.62) 1px, rgba(255, 255, 255, 0.045) 1.5px, transparent 1.85px)'
              : 'radial-gradient(circle at 8px 8px, rgba(36, 40, 46, 0.44) 0px, rgba(36, 40, 46, 0.28) .86px, rgba(255, 255, 255, 0.68) 1.5px, transparent 1.85px)',
            backgroundSize: '17px 17px',
            backgroundPosition: 'center top'
          }}
        />

        {/* Subtle Matte Wall Micro-Grain */}
        <div
          aria-hidden="true"
          className="grain-overlay pointer-events-none fixed inset-0 z-0 opacity-[0.028]"
        />

        <div aria-hidden="true" className="studio-day"/>
        <div aria-hidden="true" className="studio-night" data-on={ambientLit||undefined}/>
        <div className="window-light" aria-hidden="true"/>
        {/* LIVE Gallery Wall Stage (Always rendered behind the frosted studio glass door -> pushes gently forward as doors open!) */}
        <motion.div
          
          transition={{ duration: 0.82, ease: EASE_EXPO }}
          data-stage="" className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-1 flex-col items-center justify-center px-5 pb-8 pt-[66px] sm:px-8"
        >
          {/* Architectural 3-Column Museum Grid (90% Golden Proportion, Lamp === Shelf Width) */}
          <div className="wall-grid grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-[142px_minmax(0,828px)_142px] lg:justify-center lg:gap-6 xl:grid-cols-[158px_minmax(0,928px)_158px] xl:gap-8 2xl:grid-cols-[170px_minmax(0,990px)_170px] 2xl:gap-10">
            {/* Left Pegboard Column */}
            <div className="wall-left hidden flex-col items-center justify-between gap-8 lg:flex lg:pt-[86px] xl:pt-[96px]">
              <PegboardSkateboard isNight={isNight} animateIntro={false} />
              <PegboardBadge
                isNight={isNight}
                badgeLanded={true}
                animateLandingSwing={false}
                onClick={onOpenAbout}
              />
            </div>

            {/* Center Column: Full-Width CNC Lamp (100% Shelf-Aligned at 90% scale!) + 2-Tier Square Vinyl Rack */}
            <div ref={wallCenterRef} className="wall-center flex w-full flex-col">
              <RailLight
                isNight={isNight}
                onToggle={handleToggleLamp}
              />

              <div className="w-full space-y-8 sm:space-y-9 xl:space-y-10">
                {[
                  { rows: topRow, railLit: topRailLit, offset: 0 },
                  { rows: bottomRow, railLit: bottomRailLit, offset: 3 }
                ].map((tier, tierIdx) => (
                  <div key={tierIdx} className="relative shelf" data-lit={tier.railLit||undefined} data-slot={picking-tier.offset}>
                    <div aria-hidden="true" className="downlight"><div className="spill"/></div>
                    {/* 3 True-Color Square Vinyl Sleeves + Real HD Physical LP Discs */}
                    <div className="record-set grid grid-cols-1 gap-6 px-3 sm:grid-cols-3 sm:gap-5 sm:px-6 xl:gap-7 xl:px-7">
                      {tier.rows.map((rec, i) => (
                        <ShelfVinylItem
                          key={rec.id}
                          record={rec}
                          index={tier.offset + i}
                          isNight={isNight}
                          isActive={activeRecord.id === rec.id}
                          onHover={r=>{if(picking<0&&!doorMounted&&!focusedRecord){setBrowsing(false);handleHoverRecord(r)}}}
                          onSelect={(r) => {cancel();
                            setActiveRecord(r);
                            prefetchProjectTopSlides(r.id);
                            setFocusedRecord(r);
                          }}
                        />
                      ))}
                    </div>

                    <div className="rail" aria-hidden="true">
                      <b/><i/><i/><i/><b/>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Pegboard Column */}
            <div className="wall-right hidden flex-col items-center justify-center lg:flex lg:pt-[86px] xl:pt-[96px]">
              <Charm draw={pick} night={isNight}/>
            </div>
          </div>
        </motion.div>

        {/* Minimalist Bottom Status & Dual-Path Bar */}
        <footer className="relative z-10 mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4 px-5 py-4 text-[12.5px] sm:px-8 sm:py-5">
          <div className="wall-details" key={activeRecord.id}>
           <div>{activeRecord.num} / 06</div>
           <strong>{activeRecord.name}</strong>
           <p>{categories[Number(activeRecord.num)-1]} <span>{activeRecord.year}</span></p>
          </div>
          <div className="selector" aria-label="唱片索引">
            <div aria-hidden="true" className="notches">
            {VINYL_RECORDS.map((r,i)=><span key={r.id} data-on={i===(picking<0?indexOfRecord:picking)||undefined}>{r.num}</span>)}
            </div>
            <input type="range" min="1" max="6" step="1" value={indexOfRecord+1}
             aria-label="滑动选唱片，按回车拿起" aria-valuetext={activeRecord.name}
             onKeyDown={e=>{if(e.key==='Enter'&&picking===-1){e.preventDefault();setFocusedRecord(activeRecord)}}}
             onPointerDown={e=>{if(picking===-1)setBrowsing(true)}}
             onChange={e=>browse(Number(e.target.value)-1)}/>
          </div>
          <button type="button" aria-label="重播开场" title="重播开场" className="run-again" onClick={()=>{
             cancel();setBrowsing(false);window.scrollTo(0,0);setActiveRecord(VINYL_RECORDS[0]);setDoorUnlocked(false);setDoorMounted(true)
          }}><RotateCcw size={14} strokeWidth={1.6}/><span>重播开场</span></button>
          <button className="visit" type="button" onClick={()=>onOpenProject(activeRecord.id)}>View project <ArrowUpRight size={18}/></button>
        </footer>

        {/* Standalone Vinyl Inspection & Side-A Tracklist Flip Overlay */}
        <RecordFocusOverlay
          record={focusedRecord}
          onClose={closeAlbum}
          onOpenProject={onOpenProject}
          onPrepareProject={onPrepareProject}
          onStartCrossfade={onStartCrossfade}
          onCancelCrossfade={onCancelCrossfade}
          readerReady={readerReady}
          transitionProgress={transitionProgress}
        />
      </div>
    </LayoutGroup>
  );
}

