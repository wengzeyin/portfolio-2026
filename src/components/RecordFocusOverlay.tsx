import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, animate, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight, Disc3, RotateCw, X } from 'lucide-react';
import type { VinylRecord } from '../data/records';
import { soundEngine } from '../utils/soundEngine';

interface RecordFocusOverlayProps {
  record: VinylRecord | null;
  onClose: () => void;
  onOpenProject: (projectId: string, anchor?: string) => void;
}

const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function RecordFocusOverlay({
  record,
  onClose,
  onOpenProject
}: RecordFocusOverlayProps) {
  const [flipped, setFlipped] = useState(false);
  const [discOut, setDiscOut] = useState(false);
  const turn=useMotionValue(0);
  const out=useMotionValue(.23);
  const discX=useTransform(out,v=>(72*v)+'%');
  const jacketX=useTransform(out,v=>(-69*v)+'%');
  const grab=useRef<null|{x:number;y:number;fraction:number;spin:boolean;last:number;t:number;speed:number;walk:number}>(null);
  const openDisc=(visible:boolean)=>{
    setDiscOut(visible);if(visible)setFlipped(false);
    animate(out,visible?.69:.23,{type:'spring',stiffness:185,damping:24});
  };
  const spin=(degrees:number)=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    animate(turn,turn.get()+degrees,{duration:Math.min(3.2,.62+Math.abs(degrees)*.0025),ease:[.16,.72,.26,1]});
  };
  const cardRef = useRef<HTMLDivElement | null>(null);
  const swiped=useRef(false);const dragStartX = useRef<number | null>(null);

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
    if (!record) return;
    setFlipped(false);
    setDiscOut(false);
    turn.jump(0);out.jump(.23);grab.current=null;
    normX.set(0);
    normY.set(0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.playShelfThud();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [record, onClose, normX, normY]);

  const toggleFlip = () => {
    soundEngine.playPaperSlide();
    if(discOut)openDisc(false);setFlipped((f) => !f);
  };

  const toggleDisc = () => {
    soundEngine.playPaperSlide();
    if(!discOut){soundEngine.playVinylSpin();spin(275)}
    openDisc(!discOut);
  };

  const handleVinylClick = () => {
    if (!record) return;
    if (discOut) {
      // 2nd click on the vinyl disc directly enters the project detail page!
      onClose();
      onOpenProject(record.id);
      return;
    }
    soundEngine.playVinylSpin();
    openDisc(true);spin(420);
  };

  return (
    <AnimatePresence>
      {record && (
        <motion.div
          role="dialog" data-focus-lp="" data-extended={discOut||undefined}
          aria-modal="true"
          aria-label={`${record.name} 专辑独立展示`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={{ duration: 0.24 }}
          onClick={() => {
            soundEngine.playShelfThud();
            onClose();
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090a0d]/82 px-4 py-8 backdrop-blur-xl"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playShelfThud();
              onClose();
            }}
            aria-label="放回唱片架"
            className="fixed right-6 top-6 z-30 grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/8 text-white/85 backdrop-blur-md transition hover:bg-white/18"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Center Record + Sliding Vinyl Disc Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ duration: 0.38, ease: EASE_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="lp-stage relative flex items-center justify-center"
            style={{ perspective: '1300px' }}
          >
            {/* Sliding & Spinnable HD Physical 12" LP Vinyl Disc */}
            <motion.button
              type="button"
              onClick={e=>{ if(e.detail===0)handleVinylClick() }}
              title="右拉抽出，沿边缘拨动旋转"
              aria-label={discOut ? '进入项目详情' : '抽出并旋转黑胶唱片'}
              onPointerDown={e=>{
                if(!e.isPrimary||e.button!==0)return;
                e.currentTarget.setPointerCapture(e.pointerId);
                turn.stop();out.stop();
                grab.current={x:e.clientX,y:e.clientY,fraction:out.get(),spin:false,last:e.clientY,t:e.timeStamp,speed:0,walk:0}
              }}
              onPointerMove={e=>{
                const g=grab.current;
                if(!g||!e.isPrimary)return;
                const dx=e.clientX-g.x,dy=e.clientY-g.y;
                const distance=Math.hypot(dx,dy);
                if(g.walk<4 && distance>=4){g.spin=Math.abs(dy)>Math.abs(dx);if(!g.spin)soundEngine.playPaperSlide()}
                g.walk=Math.max(g.walk,distance);if(g.walk<4)return;
                const diameter=e.currentTarget.offsetWidth;
                if(g.spin){
                  const degrees=(e.clientY-g.last)*135/diameter;
                  turn.set(turn.get()+degrees);
                  g.speed=.34*g.speed+.66*degrees/Math.max(6,e.timeStamp-g.t);
                  g.t=e.timeStamp;g.last=e.clientY
                }else out.set(Math.max(.12,Math.min(.79,g.fraction+dx*1.85/diameter)))
              }}
              onPointerUp={e=>{
                const g=grab.current;if(!g||!e.isPrimary)return;
                grab.current=null;
                if(g.walk<4){handleVinylClick();return}
                if(g.spin){
                  soundEngine.playVinylSpin();openDisc(discOut);
                  spin(Math.max(-1100,Math.min(1100,g.speed*620))*Math.exp(-(e.timeStamp-g.t)/115))
                }else{
                  const extended=out.get()>.42;openDisc(extended);if(extended&&!discOut)spin(190)
                }
              }}
              onLostPointerCapture={()=>{if(grab.current){grab.current=null;openDisc(discOut)}}}
              style={{x:discX,rotate:turn,touchAction:'none'}}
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

            {/* 3D Flippable Square 1:1 Album Sleeve (Front = Square Cover, Back = Side-A Tracklist) */}
            <motion.div
              ref={cardRef}
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse' || !cardRef.current) return;
                const rect = cardRef.current.getBoundingClientRect();
                normX.set((e.clientX - rect.left) / rect.width - 0.5);
                normY.set((e.clientY - rect.top) / rect.height - 0.5);
              }}
              onPointerLeave={() => {
                normX.set(0);
                normY.set(0);
              }}
              onPointerDown={(e) => {
                if(!e.isPrimary||e.button!==0)return;
                if(!(e.target as Element).closest('button'))e.currentTarget.setPointerCapture(e.pointerId);
                swiped.current=false;dragStartX.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (dragStartX.current !== null) {
                  const dx = e.clientX - dragStartX.current;
                  dragStartX.current = null;
                  if (Math.abs(dx) > 45) {swiped.current=true;
                    toggleFlip();
                  } else if (!flipped && Math.abs(dx) < 10 && record) {
                    // Direct 2nd click on the focused front cover enters project details immediately
                    onClose();
                    onOpenProject(record.id);
                  }
                }
              }}
              style={{
                x:jacketX,touchAction:"pan-y",rotateX: tiltX,
                rotateY: tiltY,
                transformStyle: 'preserve-3d'
              }}

              transition={{ type: 'spring', stiffness: 190, damping: 24 }}
              className="relative z-10 w-[min(78vw,416px)] select-none"
            >
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.65, ease: EASE_EXPO }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative aspect-square w-full"
              >
                {/* FRONT FACE: 100% Original Uncropped Project Cover (Click directly enters project) */}
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  title="点击封面直接进入项目详情 · 左右拖动翻面"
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

                {/* BACK FACE: Album Side-A Tracklist (clickable chapter jump!) */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                    backgroundColor: record.backBg,
                    color: record.backInk
                  }}
                  inert={!flipped} className="songs absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[16px] p-6 shadow-[0_32px_80px_-18px_rgba(0,0,0,0.85)] ring-1 ring-white/15 sm:p-7"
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

                  {/* Clickable Tracklist Table (All 6 tracks fit spaciously on square back jacket!) */}
                  <div className="my-2 flex-1 divide-y divide-white/10 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {record.tracks.map((track) => (
                      <button
                        key={track.no}
                        type="button"
                        onClick={(e) => {
                          if(e.detail!==0&&swiped.current)return;
                          onClose();
                          onOpenProject(record.id, track.anchor);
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

          {/* Bottom Controls Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="lp-controls mt-8 flex flex-col items-center gap-3 text-center"
          >
            <p className="text-[12px] text-white/52">
              {flipped?'点击曲目进入对应章节':discOut?'沿黑胶边缘上下拨动，松手后自然减速':'左右滑动翻面 · 向右抽出黑胶'}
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
                onClick={() => {
                  onClose();
                  onOpenProject(record.id);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-[13px] font-semibold text-[#090b0a] transition hover:brightness-110"
                style={{ backgroundColor: record.accent }}
              >
                <span>查看完整项目</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

