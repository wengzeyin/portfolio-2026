import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { VINYL_RECORDS, type VinylRecord } from '../data/records';
import { PROJECTS } from '../data/projects';
import { RecordFocusOverlay } from './RecordFocusOverlay';
import { soundEngine } from '../utils/soundEngine';

const prefetchedProjects = new Set<string>();
function prefetchProjectTopSlides(projectId: string) {
  if (prefetchedProjects.has(projectId)) return;
  prefetchedProjects.add(projectId);
  const proj = PROJECTS.find((p) => p.id === projectId);
  if (!proj) return;
  // Gently warm browser cache for the first 3 full-width slides + first 8 sidebar thumbs
  proj.slides.slice(0, 3).forEach((s) => {
    if (s.imgSrc) {
      const img = new Image();
      img.decoding = 'async';
      img.src = s.imgSrc;
    }
  });
  proj.slides.slice(0, 8).forEach((s) => {
    if (s.thumb) {
      const t = new Image();
      t.decoding = 'async';
      t.src = s.thumb;
    }
  });
}

interface RecordsWallProps {
  isNight: boolean;
  onToggleNight: () => void;
  onOpenProject: (projectId: string, anchor?: string) => void;
  onOpenAbout: () => void;
}

const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Real Studio CNC Anodized Aluminum & Opal-Glass Gallery Lamp (`1YIN RECORDS`)
 * with an interactive metallic Pull-Ring Switch (拉环) hanging directly from its right underside.
 */
function StudioGalleryLamp({
  isNight,
  ambientLit,
  animateIntro,
  onToggle
}: {
  isNight: boolean;
  ambientLit: boolean;
  animateIntro: boolean;
  onToggle: () => void;
}) {
  const [pullOffset, setPullOffset] = useState(0);
  const [cordHovered, setCordHovered] = useState(false);
  const pulledRef = useRef(false);

  const triggerPull = () => {
    setPullOffset(18);
    onToggle();
    window.setTimeout(() => setPullOffset(0), 175);
  };

  return (
    <motion.div
      initial={animateIntro ? { opacity: 0, y: -18 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_EXPO }}
      className="relative mx-auto mb-12 flex w-full max-w-[540px] flex-col items-center select-none sm:mb-[58px]"
    >
      {/* Warm 2700K downward gallery wash cast onto the pegboard in Night Mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-3 left-1/2 -z-10 h-[210px] w-[142%] -translate-x-1/2 rounded-full transition-opacity duration-1000"
        style={{
          opacity: isNight && ambientLit ? 1 : 0,
          background:
            'radial-gradient(ellipse 56% 52% at 50% 18%, rgba(255, 224, 172, 0.34), rgba(255, 206, 138, 0.12) 48%, transparent 78%)'
        }}
      />

      {/* Real Studio-Photographed CNC Aluminum + Opal Glass Lamp Body */}
      <div className="relative w-full">
        <button
          type="button"
          onClick={triggerPull}
          aria-label={isNight ? '关闭灯箱（切换白天模式）' : '点亮灯箱（切换夜晚模式）'}
          className="group relative block w-full cursor-pointer rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#40d899]"
        >
          {/* Day Mode (Unlit Matte Opal) base layer */}
          <img
            src="assets/prop-lamp-off.webp"
            alt="1YIN RECORDS CNC 铝合金灯箱"
            draggable={false}
            className="block w-full rounded-[4px] transition-[opacity,filter] duration-700"
            style={{
              opacity: isNight ? 0 : 1,
              filter: 'drop-shadow(0 10px 18px rgba(24,28,36,0.16))'
            }}
          />
          {/* Night Mode (2700K Warm Illuminated Opal) crossfade layer */}
          <img
            src="assets/prop-lamp-on.webp"
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute inset-0 block h-full w-full rounded-[4px] transition-[opacity,filter] duration-700"
            style={{
              opacity: isNight ? 1 : 0,
              filter: ambientLit
                ? 'drop-shadow(0 12px 26px rgba(0,0,0,0.68)) drop-shadow(0 6px 22px rgba(255,214,148,0.42))'
                : 'drop-shadow(0 12px 24px rgba(0,0,0,0.62))'
            }}
          />
          {/* Razor-sharp Retina laser-engraved 1YIN RECORDS typography on anodized aluminum */}
          <span
            aria-hidden="true"
            className="font-mono-tech pointer-events-none absolute left-[4.4%] top-[14%] z-10 text-[11.5px] font-semibold tracking-[0.2em] transition-colors duration-700 sm:text-[13px]"
            style={{
              color: isNight ? 'rgba(30, 34, 40, 0.92)' : 'rgba(42, 46, 54, 0.86)',
              textShadow: isNight
                ? '0 1px 0 rgba(255, 255, 255, 0.24)'
                : '0 1px 0 rgba(255, 255, 255, 0.65)'
            }}
          >
            1YIN RECORDS
          </span>
        </button>

        {/* Tactile Metallic Pull-Chain + Pull-Ring Switch (拉环) hanging directly from right underside of lamp */}
        <div className="absolute right-[21px] top-[calc(100%-3px)] z-30 flex flex-col items-center">
          {/* Tiny machined bushing grommet under lamp */}
          <span
            aria-hidden="true"
            className="h-[4px] w-[7px] rounded-b-[2px] transition-colors duration-500"
            style={{
              background: isNight
                ? 'linear-gradient(90deg, #525760, #9da3ad, #4a4f57)'
                : 'linear-gradient(90deg, #989da6, #dcdfe4, #878c94)'
            }}
          />

          <motion.button
            type="button"
            role="switch"
            aria-checked={isNight}
            aria-label={isNight ? '拉动拉环关闭暖光' : '拉动拉环开启展厅暖光'}
            drag="y"
            dragConstraints={{ top: 0, bottom: 28 }}
            dragElastic={0.16}
            dragSnapToOrigin
            onDrag={(_, info) => {
              if (info.offset.y > 16 && !pulledRef.current) {
                pulledRef.current = true;
                onToggle();
              }
            }}
            onDragEnd={() => {
              pulledRef.current = false;
            }}
            onClick={(e) => {
              e.stopPropagation();
              triggerPull();
            }}
            onPointerEnter={() => setCordHovered(true)}
            onPointerLeave={() => setCordHovered(false)}
            animate={{ y: pullOffset }}
            transition={{ type: 'spring', stiffness: 460, damping: 20 }}
            title={isNight ? '下拉或点击拉环关灯' : '下拉或点击拉环开灯'}
            className="group relative flex cursor-grab flex-col items-center px-2.5 pb-2 active:cursor-grabbing focus-visible:outline-none"
          >
            {/* Fine beaded metallic pull-chain */}
            <span
              className="w-[1.5px] transition-all duration-300"
              style={{
                height: cordHovered ? 30 : 25,
                background: isNight
                  ? 'repeating-linear-gradient(180deg, rgba(255,234,198,0.84) 0px, rgba(255,234,198,0.84) 2.5px, rgba(130,136,146,0.4) 2.5px, rgba(130,136,146,0.4) 4.5px)'
                  : 'repeating-linear-gradient(180deg, rgba(64,68,76,0.62) 0px, rgba(64,68,76,0.62) 2.5px, rgba(190,194,200,0.42) 2.5px, rgba(190,194,200,0.42) 4.5px)'
              }}
            />

            {/* Machined Brushed-Silver Pull Ring (拉环) */}
            <span
              className="relative flex h-[16px] w-[16px] items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-110"
              style={{
                border: isNight ? '2.2px solid #d7dce4' : '2.2px solid #8a909a',
                background: isNight
                  ? 'radial-gradient(circle at 32% 28%, rgba(255,232,190,0.18), rgba(20,22,26,0.35))'
                  : 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.5), rgba(220,224,230,0.12))',
                boxShadow: isNight
                  ? '0 4px 10px rgba(0,0,0,0.65), 0 0 10px rgba(255,216,154,0.34), inset 0 1px 1px rgba(255,255,255,0.45)'
                  : '0 4px 9px rgba(20,24,32,0.18), inset 0 1px 1px rgba(255,255,255,0.85)'
              }}
            >
              {/* Tiny collar clasp at top of ring */}
              <span
                aria-hidden="true"
                className="absolute -top-[4px] h-[4px] w-[4px] rounded-full"
                style={{
                  background: isNight ? '#e4e8ee' : '#858b94'
                }}
              />
            </span>

            {/* Whisper hover hint right next to ring */}
            <span
              className="font-mono-tech pointer-events-none absolute left-full top-[28px] ml-0.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] tracking-wider opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              style={{
                backgroundColor: isNight ? 'rgba(24,26,31,0.84)' : 'rgba(255,255,255,0.86)',
                color: isNight ? 'rgba(255,232,196,0.92)' : 'rgba(24,26,31,0.72)',
                border: isNight
                  ? '1px solid rgba(255,255,255,0.12)'
                  : '1px solid rgba(24,26,31,0.08)'
              }}
            >
              {isNight ? '拉环关灯' : '拉环开灯'}
            </span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * True-color, zero-overexposure Original Album Cover + Real Studio-Rendered Grooved Vinyl Disc
 */
function ShelfVinylItem({
  record,
  index,
  isNight,
  animateIntro,
  isActive,
  onHover,
  onSelect
}: {
  record: VinylRecord;
  index: number;
  isNight: boolean;
  animateIntro: boolean;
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
      initial={animateIntro ? { opacity: 0, y: -32 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.62,
        delay: animateIntro ? 0.24 + index * 0.09 : 0,
        ease: EASE_EXPO
      }}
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
      <div className="relative w-full max-w-[min(266px,29vh)] pr-[36px] sm:pr-[40px]">
        {/* Real HD Physical 12" LP Vinyl Disc Peeking Out Right (Draggable!) */}
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 44 }}
          dragElastic={0.18}
          onDragStart={() => {
            setDraggingDisc(true);
            soundEngine.playPaperSlide();
          }}
          onDragEnd={() => {
            setDraggingDisc(false);
            discDragX.set(0);
          }}
          style={{ x: smoothDragX }}
          animate={{
            translateX: hovered || draggingDisc ? 26 : 0,
            rotate: hovered ? 26 : 0
          }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          title="拖动抽出黑胶"
          className="absolute right-[2px] top-1/2 z-0 aspect-square h-[92%] -translate-y-1/2 cursor-grab rounded-full active:cursor-grabbing"
        >
          <img
            src={record.vinylSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none h-full w-full rounded-full object-cover transition-[filter] duration-700"
            style={{
              filter: isNight
                ? 'drop-shadow(0 12px 20px rgba(0,0,0,0.74))'
                : 'brightness(1.04) drop-shadow(0 9px 16px rgba(20,24,32,0.26))'
            }}
          />
        </motion.div>

        {/* 100% True-Color Square 1:1 Original Vinyl Jacket (Figma Square Covers!) */}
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
          className="group relative z-10 block aspect-square w-full cursor-pointer overflow-hidden rounded-[5px] bg-[#16181c] text-left transition-shadow duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#40d899]"
          style={{
            boxShadow: isNight
              ? hovered
                ? '0 22px 40px -10px rgba(0,0,0,0.82), 0 0 0 1px rgba(255,255,255,0.16)'
                : '0 12px 24px -6px rgba(0,0,0,0.68), 0 0 0 1px rgba(255,255,255,0.09)'
              : hovered
                ? '0 20px 38px -10px rgba(20,24,32,0.26), 0 0 0 1px rgba(0,0,0,0.08)'
                : '0 10px 22px -6px rgba(20,24,32,0.16), 0 0 0 1px rgba(0,0,0,0.06)'
          }}
        >
          <img
            src={record.coverSrc}
            alt={record.name}
            draggable={false}
            className="block h-full w-full object-cover"
          />

          {/* Subtle paper top rim highlight (never washes out artwork) */}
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

          {isActive && (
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
 * Compact Blank Blonde Maple Mini Skateboard — tightly placed on the left pegboard column (ZERO text!)
 */
function PegboardSkateboard({
  isNight,
  animateIntro
}: {
  isNight: boolean;
  animateIntro: boolean;
}) {
  const [tilt, setTilt] = useState(0);

  return (
    <motion.div
      initial={animateIntro ? { opacity: 0, y: -24 } : false}
      animate={{ opacity: 1, y: 0, rotate: tilt }}
      transition={{
        opacity: { duration: 0.58, delay: animateIntro ? 0.72 : 0 },
        y: { duration: 0.58, delay: animateIntro ? 0.72 : 0, ease: EASE_EXPO },
        rotate: { type: 'spring', stiffness: 170, damping: 16 }
      }}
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
      {/* Brushed-silver pegboard mounting peg */}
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
      <img
        src="assets/prop-skateboard.webp"
        alt="无字原木迷你滑板"
        draggable={false}
        className="h-[154px] w-auto object-contain transition-[filter] duration-700 xl:h-[176px]"
        style={{
          filter: isNight
            ? 'brightness(0.9) drop-shadow(0 16px 22px rgba(0,0,0,0.7))'
            : 'brightness(1.04) saturate(0.95) drop-shadow(0 14px 18px rgba(20,24,32,0.18))'
        }}
      />
    </motion.div>
  );
}

/**
 * Studio Frosted PVC Work Card (Reference Image 3) — genuinely hooked on a machined pegboard hanger bar!
 */
function PegboardBadge({
  isNight,
  animateIntro,
  onClick
}: {
  isNight: boolean;
  animateIntro: boolean;
  onClick: () => void;
}) {
  const [swayTick, setSwayTick] = useState(0);

  return (
    <motion.div
      initial={animateIntro ? { opacity: 0, y: -26 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: animateIntro ? 0.84 : 0, ease: EASE_EXPO }}
      className="relative flex flex-col items-center select-none"
    >
      {/* Real machined brushed-silver pegboard strap bar so the white lanyard genuinely hangs from the board */}
      <div
        aria-hidden="true"
        className="relative z-20 -mb-[5px] flex h-[8px] w-[30px] items-center justify-center rounded-full transition-all duration-500"
        style={{
          background: isNight
            ? 'linear-gradient(180deg, #b6bcc6 0%, #686e78 65%, #3d4149 100%)'
            : 'linear-gradient(180deg, #eef0f3 0%, #c6cbd2 65%, #9ca2ab 100%)',
          boxShadow: isNight
            ? '0 4px 10px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.45)'
            : '0 3px 8px rgba(20,24,32,0.2), inset 0 1px 0 rgba(255,255,255,0.95)'
        }}
      />

      <motion.button
        type="button"
        onPointerEnter={() => setSwayTick((n) => n + 1)}
        onClick={() => {
          soundEngine.playPaperSlide();
          onClick();
        }}
        title="翁泽吟工牌 · 点击查看个人介绍与 3D 工牌"
        className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#40d899]"
      >
        <motion.div
          key={swayTick}
          animate={swayTick > 0 ? { rotate: [0, -3.5, 2.4, -1.1, 0] } : { rotate: 0 }}
          transition={{ duration: 1.05, ease: 'easeOut' }}
          style={{ transformOrigin: '50% 0%' }}
        >
          <img
            src="assets/prop-badge.webp"
            alt="翁泽吟 UI/UX 设计师工牌"
            draggable={false}
            className="h-[234px] w-auto object-contain transition-[filter] duration-700 xl:h-[262px]"
            style={{
              filter: isNight
                ? 'brightness(0.86) contrast(1.04) drop-shadow(0 18px 24px rgba(0,0,0,0.72))'
                : 'drop-shadow(0 14px 20px rgba(20,24,32,0.16))'
            }}
          />
        </motion.div>
      </motion.button>
    </motion.div>
  );
}

/**
 * Studio Designer Merch Keychain (Reference Image 2: Chrome Carabiner + 1YIN Strap + Figma + Codex)
 * Tightly mounted on a machined brushed-silver pegboard hook pin right next to the vinyl shelves.
 */
function PegboardKeychain({
  isNight,
  animateIntro
}: {
  isNight: boolean;
  animateIntro: boolean;
}) {
  const [clinkTick, setClinkTick] = useState(0);

  const handleClink = () => {
    soundEngine.playMetalClink();
    setClinkTick((n) => n + 1);
  };

  return (
    <motion.div
      initial={animateIntro ? { opacity: 0, y: -26 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.68, delay: animateIntro ? 0.8 : 0, ease: EASE_EXPO }}
      className="relative flex flex-col items-center select-none"
    >
      {/* Brushed-silver pegboard hook pin threaded inside the carabiner top arch */}
      <span
        aria-hidden="true"
        className="z-20 -mb-[10px] h-[9px] w-[9px] rounded-full"
        style={{
          background: isNight
            ? 'radial-gradient(circle at 35% 30%, #e4e8ee, #555b64)'
            : 'radial-gradient(circle at 35% 30%, #f7f8fa, #9197a0)',
          boxShadow: isNight ? '0 4px 9px rgba(0,0,0,0.78)' : '0 3px 7px rgba(20,24,32,0.24)'
        }}
      />

      <motion.div
        drag
        dragConstraints={{ left: -24, right: 24, top: -12, bottom: 32 }}
        dragElastic={0.3}
        dragSnapToOrigin
        onPointerEnter={handleClink}
        onDragStart={handleClink}
        onDragEnd={handleClink}
        onClick={handleClink}
        key={clinkTick}
        animate={clinkTick > 0 ? { rotate: [0, 6.2, -4.4, 2, 0] } : { rotate: 0 }}
        transition={{ duration: 0.98, ease: 'easeOut' }}
        style={{ transformOrigin: '50% 6%' }}
        title="Figma & Codex 潮牌钥匙串 · 拖拽或点击摇晃"
        className="cursor-grab active:cursor-grabbing"
      >
        <img
          src="assets/prop-keychain.webp"
          alt="1YIN Figma & Codex 金属钥匙串"
          draggable={false}
          className="h-[244px] w-auto object-contain transition-[filter] duration-700 xl:h-[276px]"
          style={{
            filter: isNight
              ? 'brightness(0.9) contrast(1.06) drop-shadow(0 20px 26px rgba(0,0,0,0.74))'
              : 'drop-shadow(0 15px 20px rgba(20,24,32,0.18))'
          }}
        />
      </motion.div>
    </motion.div>
  );
}

export function RecordsWall({
  isNight,
  onToggleNight,
  onOpenProject,
  onOpenAbout
}: RecordsWallProps) {
  const [activeRecord, setActiveRecord] = useState<VinylRecord>(VINYL_RECORDS[0]);
  const [focusedRecord, setFocusedRecord] = useState<VinylRecord | null>(null);

  // Staggered 0.8–1.2s gallery illumination sequence when turning lamp ON
  const [ambientLit, setAmbientLit] = useState(isNight);
  const [topRailLit, setTopRailLit] = useState(isNight);
  const [bottomRailLit, setBottomRailLit] = useState(isNight);

  const [animateIntro] = useState(() => {
    try {
      if (sessionStorage.getItem('1yin-wall-entered-v5') === '1') return false;
      sessionStorage.setItem('1yin-wall-entered-v5', '1');
      return true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (isNight) {
      const t1 = window.setTimeout(() => setAmbientLit(true), 120);
      const t2 = window.setTimeout(() => setTopRailLit(true), 360);
      const t3 = window.setTimeout(() => setBottomRailLit(true), 620);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    }
    setBottomRailLit(false);
    setTopRailLit(false);
    setAmbientLit(false);
  }, [isNight]);

  const handleHoverRecord = useCallback((rec: VinylRecord) => {
    setActiveRecord(rec);
    prefetchProjectTopSlides(rec.id);
  }, []);

  const handleToggleLamp = () => {
    soundEngine.playSwitchClick(!isNight);
    onToggleNight();
  };

  const topRow = VINYL_RECORDS.slice(0, 3);
  const bottomRow = VINYL_RECORDS.slice(3, 6);

  return (
    <div
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-hidden transition-colors duration-700"
      style={{
        backgroundColor: isNight ? '#16181c' : '#ecebe7',
        color: isNight ? '#f4f5f7' : '#16181c'
      }}
    >
      {/* Fine Architectural Micro-Pegboard Background (Small, refined 5px precision holes on 34px grid) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700"
        style={{
          backgroundImage: isNight
            ? 'radial-gradient(circle at 17px 17px, rgba(4, 5, 7, 0.72) 0px, rgba(4, 5, 7, 0.62) 2.3px, rgba(255, 255, 255, 0.045) 3.1px, transparent 3.7px)'
            : 'radial-gradient(circle at 17px 17px, rgba(36, 40, 46, 0.22) 0px, rgba(36, 40, 46, 0.16) 2.3px, rgba(255, 255, 255, 0.68) 3.1px, transparent 3.7px)',
          backgroundSize: '34px 34px',
          backgroundPosition: 'center top'
        }}
      />

      {/* Subtle Matte Wall Micro-Grain */}
      <div
        aria-hidden="true"
        className="grain-overlay pointer-events-none fixed inset-0 z-0 opacity-[0.028]"
      />

      {/* Ambient Studio Lighting Wash (Warm 2700K downward cone in Night / Soft gallery skylight in Day) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-1000"
        style={{
          opacity: isNight ? (ambientLit ? 1 : 0.14) : 1,
          background: isNight
            ? 'radial-gradient(ellipse 60% 48% at 50% 16%, rgba(255, 218, 162, 0.18), rgba(255, 200, 132, 0.05) 48%, rgba(8, 9, 12, 0.42) 100%)'
            : 'radial-gradient(ellipse 74% 58% at 22% 8%, rgba(255, 255, 255, 0.62), transparent 62%), radial-gradient(ellipse 68% 55% at 86% 90%, rgba(196, 192, 184, 0.22), transparent 66%)'
        }}
      />

      {/* Cohesive, Generously Proportioned Centered Wall Stage */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-1 flex-col items-center justify-center px-5 pb-10 pt-[70px] sm:px-8">
        {/* Centered CNC Gallery Lamp + Attached Hanging Pull-Ring Switch */}
        <StudioGalleryLamp
          isNight={isNight}
          ambientLit={ambientLit}
          animateIntro={animateIntro}
          onToggle={handleToggleLamp}
        />

        {/* Tight 3-Column Museum Wall Composition: Left Props | 2-Tier Square Vinyl Rack | Right Keychain */}
        <div className="grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-[152px_minmax(0,860px)_152px] lg:justify-center lg:gap-7 xl:grid-cols-[168px_minmax(0,920px)_168px] xl:gap-9">
          {/* Left Pegboard Column: Compact Maple Skateboard + Shortened Hanging Frosted PVC Badge */}
          <div className="hidden flex-col items-center justify-between gap-9 lg:flex">
            <PegboardSkateboard isNight={isNight} animateIntro={animateIntro} />
            <PegboardBadge
              isNight={isNight}
              animateIntro={animateIntro}
              onClick={onOpenAbout}
            />
          </div>

          {/* Centerpiece: Two-Tier Real Studio Brushed-Aluminum Square Vinyl Record Rack */}
          <div className="w-full space-y-9 sm:space-y-10">
            {[
              { rows: topRow, railLit: topRailLit, offset: 0 },
              { rows: bottomRow, railLit: bottomRailLit, offset: 3 }
            ].map((tier, tierIdx) => (
              <div key={tierIdx} className="relative">
                {/* 3 True-Color Square Vinyl Sleeves + Real HD Physical LP Discs */}
                <div className="grid grid-cols-1 gap-6 px-3 sm:grid-cols-3 sm:gap-6 sm:px-7">
                  {tier.rows.map((rec, i) => (
                    <ShelfVinylItem
                      key={rec.id}
                      record={rec}
                      index={tier.offset + i}
                      isNight={isNight}
                      animateIntro={animateIntro}
                      isActive={activeRecord.id === rec.id}
                      onHover={handleHoverRecord}
                      onSelect={(r) => {
                        setActiveRecord(r);
                        prefetchProjectTopSlides(r.id);
                        setFocusedRecord(r);
                      }}
                    />
                  ))}
                </div>

                {/* Ultra-Low Crystal Clear Acrylic Retaining Lip (Never blocks album text) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none relative z-20 mx-1.5 -mt-[7px] h-[7px] rounded-t-[2px] border-t backdrop-blur-[1px] transition-colors duration-700"
                  style={{
                    background: isNight
                      ? 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 100%)'
                      : 'linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.2) 100%)',
                    borderColor: isNight ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.92)'
                  }}
                />

                {/* Real Studio-Rendered Brushed CNC Aluminum Shelf Rail (NOT CSS-drawn!) */}
                <div className="relative z-20 h-[12px] w-full overflow-hidden rounded-[2px]">
                  <img
                    src="assets/prop-shelf-day.webp"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="block h-full w-full object-fill transition-opacity duration-700"
                    style={{ opacity: isNight ? 0 : 1 }}
                  />
                  <img
                    src="assets/prop-shelf-night.webp"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 block h-full w-full object-fill transition-opacity duration-700"
                    style={{ opacity: isNight ? 1 : 0 }}
                  />
                </div>

                {/* Cast Shelf Wall Shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none relative z-10 mx-auto h-[10px] w-[99%] -mt-[2px] rounded-b-md transition-opacity duration-700"
                  style={{
                    background: isNight
                      ? 'linear-gradient(180deg, rgba(0,0,0,0.68), transparent)'
                      : 'linear-gradient(180deg, rgba(22,26,34,0.16), transparent)'
                  }}
                />

                {/* Sequential Warm 2700K Under-Shelf LED Strip Glow in Night Mode */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none mx-auto -mt-[10px] h-[2px] w-[93%] rounded-b-full transition-all duration-700"
                  style={{
                    opacity: tier.railLit ? 1 : 0,
                    background:
                      'linear-gradient(90deg, transparent 2%, #ffe0ad 18%, #fff3dc 50%, #ffe0ad 82%, transparent 98%)',
                    boxShadow: tier.railLit
                      ? '0 4px 16px rgba(255, 210, 142, 0.72), 0 12px 34px rgba(255, 195, 118, 0.34)'
                      : 'none'
                  }}
                />
              </div>
            ))}
          </div>

          {/* Right Pegboard Column: Hanging Figma & Codex Merch Keychain */}
          <div className="hidden flex-col items-center justify-center lg:flex">
            <PegboardKeychain isNight={isNight} animateIntro={animateIntro} />
          </div>
        </div>
      </div>

      {/* Minimalist Bottom Status & Dual-Path Bar */}
      <footer className="relative z-10 mx-auto flex w-full max-w-[1260px] items-center justify-between gap-4 px-5 py-4 text-[12.5px] sm:px-8 sm:py-5">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="font-mono-tech font-semibold tracking-wider"
            style={{ color: activeRecord.accent }}
          >
            {activeRecord.num} / 06
          </span>
          <span className="truncate font-semibold">{activeRecord.name}</span>
          <span
            className="hidden truncate sm:inline"
            style={{ color: isNight ? 'rgba(255,255,255,0.48)' : 'rgba(22,24,28,0.52)' }}
          >
            · {activeRecord.subtitle}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenProject(activeRecord.id)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-[12.5px] font-medium backdrop-blur-md transition"
          style={{
            borderColor: isNight ? 'rgba(255,255,255,0.16)' : 'rgba(22,24,28,0.15)',
            backgroundColor: isNight ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.72)',
            color: isNight ? '#ffffff' : '#151619'
          }}
        >
          <span>查看项目</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </footer>

      {/* Standalone Vinyl Inspection & Side-A Tracklist Flip Overlay */}
      <RecordFocusOverlay
        record={focusedRecord}
        onClose={() => setFocusedRecord(null)}
        onOpenProject={onOpenProject}
      />
    </div>
  );
}
