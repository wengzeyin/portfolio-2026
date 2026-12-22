import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Download, MousePointerClick, QrCode, RotateCw } from 'lucide-react';
import { GravityPills } from './GravityPills';

const LanyardCard3D = lazy(() =>
  import('./LanyardCard3D').then((m) => ({ default: m.LanyardCard3D }))
);

interface AboutPageProps {
  onOpenResume: () => void;
  onOpenContact: () => void;
}

const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Interactive cursor-tracking cartoon eyes faithfully recreating the 👀 in original 1.01.webp */
function TrackingEyes() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
      const dist = Math.min(3.2, Math.hypot(e.clientX - cx, e.clientY - cy) / 90);
      setOffset({ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="flex items-center gap-1.5">
      {[0, 1].map((idx) => (
        <span
          key={idx}
          className="relative grid h-7 w-5 place-items-center rounded-full bg-white shadow-inner ring-1 ring-black/15"
        >
          <span
            className="h-3 w-2.5 rounded-full bg-[#151817] transition-transform duration-75"
            style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
          >
            <span className="ml-0.5 mt-0.5 block h-1 w-1 rounded-full bg-white" />
          </span>
        </span>
      ))}
    </div>
  );
}

export function AboutPage({ onOpenResume, onOpenContact }: AboutPageProps) {
  const [flipped, setFlipped] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyValue = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div data-about-dark="" className="relative min-h-[calc(100vh-var(--mast-h,80px))] overflow-hidden bg-[#0e131b] text-white">
      {/* Clean cool midnight & subtle emerald ambient glow (zero red wash) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 54% at 78% 88%, rgba(34, 168, 114, 0.22), rgba(19, 64, 52, 0.14) 46%, transparent 78%), radial-gradient(ellipse 54% 46% at 18% 26%, rgba(44, 102, 232, 0.18), transparent 72%)'
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(116,162,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(116,162,255,0.22) 1px, transparent 1px)',
          backgroundSize: '42px 42px'
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 pb-8 pt-6 sm:px-9 sm:pb-10 sm:pt-7">
        {/* Top Header matching 1.01.webp */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: EASE_EXPO }}
          className="flex items-end justify-between gap-4"
        >
          <h1
            className="bg-gradient-to-b from-white via-[#d4dcd9] to-[#7c8c88] bg-clip-text pb-1 text-[clamp(36px,4.2vw,60px)] font-extrabold leading-[1.12] tracking-[-0.03em] text-transparent"
          >
            个人介绍
          </h1>

          <div className="flex items-center gap-4">
            <span className="hidden text-[clamp(20px,2.2vw,32px)] font-light tracking-[0.02em] text-white/45 sm:inline">
              UI Designer
            </span>
            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#5089ff]/35 bg-[#5089ff]/14 px-4 py-2 text-[12.5px] font-medium text-[#a7caff] backdrop-blur-md transition hover:bg-[#5089ff]/24"
            >
              <Download className="h-3.5 w-3.5" />
              <span>查看 / 下载简历</span>
            </button>
          </div>
        </motion.header>

        {/* Faithful 1.01.webp 2-Column Bento Grid: Left Cards + Right 3D Lanyard Card */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[57%_43%] lg:items-stretch">
          {/* Left Column */}
          <div className="flex flex-col gap-5">
            {/* Top Card: 经历简述 (100% verbatim original text from 1.01.webp) */}
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.06, ease: EASE_EXPO }}
              className="relative overflow-hidden rounded-[26px] border border-[#5089ff]/22 bg-[#151e33]/72 p-6 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[22px] font-bold tracking-[-0.02em] text-white sm:text-[26px]">
                  经历简述
                </h2>
                <TrackingEyes />
              </div>

              <p className="mt-5 text-[14.5px] leading-[1.85] text-white/82 sm:text-[15.5px]">
                在设计领域，我一直以“探索新可能 + 沉淀经验值”为节奏成长：
              </p>

              <ul className="mt-3.5 space-y-2.5 text-[14.5px] leading-[1.82] text-white/88 sm:text-[15.5px]">
                <li className="flex gap-2.5">
                  <span className="text-[#5089ff]">•</span>
                  <span>2020 - 2024 年，在深圳两家企业做设计，从需求到落地，攒下 4 年实战经验；</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#5089ff]">•</span>
                  <span>2024 - 2025，探索 3D、AI 及智能硬件等领域，持续拓宽设计边界。</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#5089ff]">•</span>
                  <span>2025 - 2026，加入两步路户外 App，负责多业务线设计，深入参与产品迭代与设计系统建设。</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#5089ff]">•</span>
                  <span>从视觉表达到产品体验，持续探索更高效、更有价值的设计方式。</span>
                </li>
              </ul>
            </motion.section>

            {/* Bottom Split Row: 我做过的项目类型 + 联系我 */}
            <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Bottom-Left: 我做过的项目类型 (Real 2D Gravity-Stacking Rigid-Body Physics Pills) */}
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.14, ease: EASE_EXPO }}
                className="relative flex min-h-[280px] flex-col overflow-hidden rounded-[26px] border border-[#5089ff]/22 bg-[#151e33]/72 backdrop-blur-xl"
              >
                <GravityPills />
              </motion.section>

              {/* Bottom-Right: 联系我 (Cobalt blue card with matching blue shadow) */}
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.2, ease: EASE_EXPO }}
                className="relative flex min-h-[268px] flex-col justify-between overflow-hidden rounded-[26px] bg-gradient-to-br from-[#336dff] via-[#1a50d5] to-[#103aaa] p-6 text-[#f4f7ff] shadow-[0_24px_60px_-20px_rgba(26,80,213,0.46)]"
              >
                {/* Watermark CONTACT matching original 1.01.webp */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-3 right-3 select-none text-[46px] font-black tracking-tight text-black/[0.07]"
                >
                  CONTACT
                </span>

                <div className="flex items-center justify-between">
                  <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#f5f7fc]">
                    联系我
                  </h2>
                  <button
                    type="button"
                    onClick={onOpenContact}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f4f7ff]/12 px-3 py-1 text-[12px] font-semibold text-[#f5f7fc] transition hover:bg-[#f4f7ff]/20"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    <span>微信二维码</span>
                  </button>
                </div>

                <div className="relative z-10 mt-5 space-y-3 text-[15px] font-medium text-[#f0f5ff]">
                  <button
                    type="button"
                    onClick={() => copyValue('email', 'wengzeyin@163.com')}
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-left transition hover:bg-black/8"
                  >
                    <span>
                      <span className="mr-3 font-semibold opacity-75">邮箱</span>
                      <span className="font-mono-tech font-semibold">wengzeyin@163.com</span>
                    </span>
                    {copiedKey === 'email' && <Check className="h-4 w-4 shrink-0" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => copyValue('phone', '15219324045')}
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-left transition hover:bg-black/8"
                  >
                    <span>
                      <span className="mr-3 font-semibold opacity-75">电话</span>
                      <span className="font-mono-tech font-semibold">152 193 24045</span>
                    </span>
                    {copiedKey === 'phone' && <Check className="h-4 w-4 shrink-0" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => copyValue('wechat', 'wwwengzeyin')}
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-left transition hover:bg-black/8"
                  >
                    <span>
                      <span className="mr-3 font-semibold opacity-75">微信</span>
                      <span className="font-mono-tech font-semibold">wwwengzeyin</span>
                    </span>
                    {copiedKey === 'wechat' && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                </div>

                <div className="relative z-10 mt-4 flex items-center justify-between">
                  <span className="text-[11.5px] font-medium text-[#f0f5ff]/65">
                    点击任意项可一键复制
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-[12px] font-semibold text-[#111514] shadow-sm">
                    欢迎交流
                  </span>
                </div>
              </motion.section>
            </div>
          </div>

          {/* Right Column: Original 1.01.webp Badge Reborn as Interactive 3D Physics Lanyard (Emerald Green Stage) */}
          <motion.section
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.56, delay: 0.1, ease: EASE_EXPO }}
            className="relative flex min-h-[440px] flex-col overflow-hidden rounded-[26px] border border-[#40d899]/26 bg-[radial-gradient(circle_at_50%_18%,#1a3d2f_0%,#0f1d18_58%,#0a1210_100%)] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.6)] lg:min-h-[540px]"
          >
            {/* Subtle emerald dot pattern matching original card stage */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-22"
              style={{
                backgroundImage: 'radial-gradient(rgba(64,216,153,0.5) 1px, transparent 1px)',
                backgroundSize: '22px 22px'
              }}
            />

            <div className="pointer-events-none absolute left-4 top-4 z-20 flex items-center gap-2 rounded-full border border-white/12 bg-black/38 px-3 py-1 text-[11px] font-medium text-white/85 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#40d899]" />
              <span className="font-mono-tech">3D 工牌 · 悬停微动</span>
            </div>

            <div className="relative flex-1">
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center p-8">
                    <img
                      src="assets/mycard.webp"
                      alt="翁泽吟工牌"
                      className="h-[80%] w-auto object-contain drop-shadow-2xl"
                    />
                  </div>
                }
              >
                <LanyardCard3D flipped={flipped} onToggleFlip={() => setFlipped((f) => !f)} />
              </Suspense>
            </div>

            {/* Bottom Controls */}
            <div className="absolute inset-x-4 bottom-4 z-20 flex items-center justify-between gap-2">
              <div className="pointer-events-none inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-black/48 px-3 py-1.5 text-[11.5px] text-white/85 backdrop-blur-md">
                <MousePointerClick className="h-3.5 w-3.5 text-[#40d899]" />
                <span>悬停轻微倾斜 · 点击翻转</span>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#40d899]/40 bg-[#40d899]/18 px-3.5 py-1.5 text-[11.5px] font-medium text-[#7cf2bf] backdrop-blur-md transition hover:bg-[#40d899]/30"
              >
                <RotateCw
                  className={`h-3.5 w-3.5 transition-transform duration-300 ${
                    flipped ? 'rotate-180' : ''
                  }`}
                />
                <span>{flipped ? '翻转正面' : '翻转背面'}</span>
              </button>
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
}
