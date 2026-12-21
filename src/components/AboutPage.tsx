import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Download, MousePointerClick, QrCode, RotateCw } from 'lucide-react';

const LanyardCard3D = lazy(() =>
  import('./LanyardCard3D').then((m) => ({ default: m.LanyardCard3D }))
);

interface AboutPageProps {
  onOpenResume: () => void;
  onOpenContact: () => void;
}

const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Exact 9 project-type pills from original 1.01.webp with matching colors & playful tilt
const PROJECT_PILLS = [
  { label: '私域笔记工具', bg: '#25d68c', text: '#0b1c14', rotate: -7 },
  { label: '户外软件工具', bg: '#25d68c', text: '#0b1c14', rotate: 16 },
  { label: '达人名片工具', bg: '#e5e9e7', text: '#161b18', rotate: 3 },
  { label: '智能穿搭镜硬件', bg: '#5a6360', text: '#e8eeeb', rotate: 11 },
  { label: '达人任务管理后台', bg: '#5d6562', text: '#eef2f0', rotate: -4 },
  { label: '景区项目改版探索', bg: '#e5e9e7', text: '#161b18', rotate: -2 },
  { label: '资源互换平台', bg: '#e5e9e7', text: '#161b18', rotate: -1 },
  { label: '多个学校系统', bg: '#e5e9e7', text: '#161b18', rotate: 9 },
  { label: '智能售货机硬件', bg: '#25d68c', text: '#0b1c14', rotate: -2 }
];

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
  const pillsBoxRef = useRef<HTMLDivElement | null>(null);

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
    <div className="relative min-h-screen overflow-hidden bg-[#0a1214] text-white">
      {/* Faithful emerald ambient glow & architectural grid from original 1.01.webp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 58% at 74% 96%, rgba(62, 178, 114, 0.42), rgba(20, 62, 44, 0.25) 45%, transparent 78%), radial-gradient(ellipse 50% 45% at 22% 38%, rgba(28, 92, 65, 0.28), transparent 72%)'
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(64,216,153,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(64,216,153,0.28) 1px, transparent 1px)',
          backgroundSize: '42px 42px'
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 py-5 sm:px-9 sm:py-6">
        {/* Top Header matching 1.01.webp */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: EASE_EXPO }}
          className="flex items-end justify-between gap-4"
        >
          <h1
            className="bg-gradient-to-b from-white via-[#d4dcd9] to-[#687370] bg-clip-text text-[clamp(36px,4.2vw,60px)] font-extrabold leading-none tracking-[-0.03em] text-transparent"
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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#40d899]/35 bg-[#40d899]/14 px-4 py-2 text-[12.5px] font-medium text-[#7cf2bf] backdrop-blur-md transition hover:bg-[#40d899]/24"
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
              className="relative overflow-hidden rounded-[26px] border border-[#40d899]/22 bg-[#11271e]/72 p-6 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-8"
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
                  <span className="text-[#40d899]">•</span>
                  <span>2020 - 2024 年，在深圳两家企业做设计，从需求到落地，攒下 4 年实战经验；</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#40d899]">•</span>
                  <span>2024 - 2025，探索 3D、AI 及智能硬件等领域，持续拓宽设计边界。</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#40d899]">•</span>
                  <span>2025 - 2026，加入两步路户外 App，负责多业务线设计，深入参与产品迭代与设计系统建设。</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#40d899]">•</span>
                  <span>从视觉表达到产品体验，持续探索更高效、更有价值的设计方式。</span>
                </li>
              </ul>
            </motion.section>

            {/* Bottom Split Row: 我做过的项目类型 + 联系我 */}
            <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Bottom-Left: 我做过的项目类型 (Interactive Draggable/Bouncy Pills!) */}
              <motion.section
                ref={pillsBoxRef}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.14, ease: EASE_EXPO }}
                className="relative flex min-h-[268px] flex-col justify-between overflow-hidden rounded-[26px] border border-[#40d899]/22 bg-[#11271e]/72 p-6 backdrop-blur-xl"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="whitespace-nowrap text-[18px] font-bold tracking-[-0.02em] text-white sm:text-[20px]">
                    我做过的项目类型
                  </h2>
                  <span className="font-mono-tech shrink-0 whitespace-nowrap text-[10.5px] text-white/45">
                    可拖拽标签
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2 pb-1">
                  {PROJECT_PILLS.map((pill) => (
                    <motion.span
                      key={pill.label}
                      drag
                      dragConstraints={pillsBoxRef}
                      dragElastic={0.28}
                      whileHover={{ scale: 1.08, rotate: 0, zIndex: 20 }}
                      whileTap={{ scale: 0.96, cursor: 'grabbing' }}
                      initial={{ rotate: pill.rotate }}
                      style={{ backgroundColor: pill.bg, color: pill.text }}
                      className="inline-block cursor-grab select-none rounded-xl px-3 py-1.5 text-[13px] font-semibold shadow-[0_6px_16px_rgba(0,0,0,0.22)]"
                    >
                      {pill.label}
                    </motion.span>
                  ))}
                </div>
              </motion.section>

              {/* Bottom-Right: 联系我 (Exact bright mint card from 1.01.webp + WeChat QR trigger!) */}
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.2, ease: EASE_EXPO }}
                className="relative flex min-h-[268px] flex-col justify-between overflow-hidden rounded-[26px] bg-gradient-to-br from-[#29de93] via-[#22d389] to-[#1ac47d] p-6 text-[#0c1d15] shadow-[0_24px_60px_-20px_rgba(34,211,137,0.45)]"
              >
                {/* Watermark CONTACT matching original 1.01.webp */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-3 right-3 select-none text-[46px] font-black tracking-tight text-black/[0.07]"
                >
                  CONTACT
                </span>

                <div className="flex items-center justify-between">
                  <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#091811]">
                    联系我
                  </h2>
                  <button
                    type="button"
                    onClick={onOpenContact}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0c1d15]/12 px-3 py-1 text-[12px] font-semibold text-[#091811] transition hover:bg-[#0c1d15]/20"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    <span>微信二维码</span>
                  </button>
                </div>

                <div className="relative z-10 mt-5 space-y-3 text-[15px] font-medium text-[#0b1f16]">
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
                  <span className="text-[11.5px] font-medium text-[#0b1f16]/65">
                    点击任意项可一键复制
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-[12px] font-semibold text-[#111514] shadow-sm">
                    欢迎交流
                  </span>
                </div>
              </motion.section>
            </div>
          </div>

          {/* Right Column: Original 1.01.webp Badge Reborn as Interactive 3D Physics Lanyard */}
          <motion.section
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.56, delay: 0.1, ease: EASE_EXPO }}
            className="relative flex min-h-[440px] flex-col overflow-hidden rounded-[26px] border border-[#40d899]/24 bg-[radial-gradient(circle_at_50%_18%,#1a3b2e_0%,#0f1a17_58%,#0b1110_100%)] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.6)] lg:min-h-[540px]"
          >
            {/* Subtle dot pattern matching original card stage */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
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
