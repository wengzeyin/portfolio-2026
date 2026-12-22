import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Mail,
  MessageCircle,
  Phone,
  Printer
} from 'lucide-react';

interface ResumePageProps {
  onOpenProject: (projectId: string, anchor?: string) => void;
}

const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ResumePage({ onOpenProject }: ResumePageProps) {
  const [viewMode, setViewMode] = useState<'web' | 'pdf'>('web');
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] pb-20">
      {/* Sticky Top Action Bar */}
      <div className="sticky top-[var(--mast-h,80px)] z-20 flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] bg-white/88 px-4 py-3.5 backdrop-blur-md sm:px-8">
        <div className="flex items-baseline gap-3">
          <h1 className="text-[18px] font-semibold tracking-[-0.02em] text-[#0a0a0a]">
            个人简历
          </h1>
          <span className="hidden text-[13px] text-[#71717a] sm:inline">
            翁泽吟 · UI/UX 设计师 · 6 年经验
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Switcher */}
          <div className="inline-flex rounded-full bg-[#f4f4f5] p-0.5 text-[12.5px]">
            <button
              type="button"
              onClick={() => setViewMode('web')}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition ${
                viewMode === 'web'
                  ? 'bg-[#111214] text-white'
                  : 'text-[#52525b] hover:text-[#111214]'
              }`}
            >
              网页排版
            </button>
            <button
              type="button"
              onClick={() => setViewMode('pdf')}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition ${
                viewMode === 'pdf'
                  ? 'bg-[#111214] text-white'
                  : 'text-[#52525b] hover:text-[#111214]'
              }`}
            >
              原版 PDF 预览
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#111214] transition hover:border-black/25 sm:inline-flex"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>打印</span>
          </button>

          <a
            href="assets/resume-wengzeyin-2026.pdf"
            download="翁泽吟-UIUX设计师-2026简历.pdf"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111214] px-4 py-1.5 text-[12.5px] font-medium text-white shadow-sm transition hover:bg-[#1549cd]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>下载 PDF 简历</span>
          </a>
        </div>
      </div>

      {viewMode === 'pdf' ? (
        <div className="mx-auto max-w-[1040px] px-4 pt-6 sm:px-8">
          <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-black/[0.06] bg-[#f8f8f9] px-4 py-2.5 text-[12.5px] text-[#52525b]">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-[#1549cd]" />
                <span>翁泽吟-UIUX设计师-2026简历.pdf</span>
              </span>
              <a
                href="assets/resume-wengzeyin-2026.pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#111214] hover:text-[#1549cd]"
              >
                <span>新窗口打开</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <iframe
              src="assets/resume-wengzeyin-2026.pdf"
              title="翁泽吟个人简历 PDF"
              className="h-[82vh] w-full border-0"
            />
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-[1040px] px-4 pt-6 sm:px-8">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_260px] xl:items-start">
            {/* Main A4-Style Resume Sheet (100% verbatim from uploaded PDF) */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_EXPO }}
              className="rounded-[24px] border border-black/[0.07] bg-white p-6 shadow-[0_18px_50px_-28px_rgba(15,23,42,0.16)] sm:p-10"
            >
              {/* Header */}
              <div className="flex flex-col justify-between gap-5 border-b border-black/[0.08] pb-7 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-[32px] font-extrabold tracking-[0.06em] text-[#111214] sm:text-[36px]">
                    翁泽吟
                  </h2>
                  <div className="mt-3 space-y-1.5 text-[13.5px] text-[#4e5159]">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                      <button
                        type="button"
                        onClick={() => handleCopy('email', 'wengzeyin@163.com')}
                        className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#1549cd]"
                      >
                        <Mail className="h-3.5 w-3.5 text-[#71717a]" />
                        <span>邮箱：wengzeyin@163.com</span>
                        {copied === 'email' ? (
                          <Check className="h-3.5 w-3.5 text-[#14b875]" />
                        ) : (
                          <Copy className="h-3 w-3 opacity-40" />
                        )}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                      <button
                        type="button"
                        onClick={() => handleCopy('phone', '15219324045')}
                        className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#1549cd]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#71717a]" />
                        <span>电话：15219324045</span>
                        {copied === 'phone' && <Check className="h-3.5 w-3.5 text-[#14b875]" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy('wechat', 'wwwengzeyin')}
                        className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#1549cd]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#71717a]" />
                        <span>微信：wwwengzeyin</span>
                        {copied === 'wechat' && <Check className="h-3.5 w-3.5 text-[#14b875]" />}
                      </button>
                    </div>
                    <div>学校：广东培正学院 / 视觉传达设计（本科）</div>
                  </div>
                </div>
              </div>

              {/* 一、个人简介 */}
              <section className="mt-7">
                <h3 className="flex items-center gap-2 border-b border-black/[0.08] pb-2 text-[17px] font-bold text-[#111214]">
                  一、个人简介
                </h3>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {['UI/UX 设计', '移动端与 B 端', '产品规划与交互设计', '跨团队协作'].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[#e8f5ff] px-2.5 py-1 text-[12px] font-medium text-[#1b6ec2]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <ul className="mt-4 space-y-2.5 text-[14px] leading-[1.82] text-[#3a3d45]">
                  <li className="flex gap-2">
                    <span className="text-[#111214]">•</span>
                    <span>
                      6 年产品与 UI/UX 设计经验，曾兼任产品经理，带领过 6 人设计团队，参与 20+ 个 B/C 端项目，涵盖户外运动、电商交易、SaaS 及智能硬件等领域。
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-[#111214]">•</span>
                    <span>
                      具备产品从 0 到 1 建设及成熟产品改版经验，擅长复杂业务流程梳理、信息架构设计及跨端体验优化，能够结合业务目标与用户反馈推动产品迭代。
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-[#111214]">•</span>
                    <span>
                      熟练使用 Figma 搭建设计系统与组件库，具备动效设计及 3D 设计能力，结合 Codex 等 AI 工具开展交互原型验证、设计还原及工作流自动化。
                    </span>
                  </li>
                </ul>
              </section>

              {/* 二、工作经历 */}
              <section className="mt-8">
                <h3 className="border-b border-black/[0.08] pb-2 text-[17px] font-bold text-[#111214]">
                  二、工作经历
                </h3>

                <div className="mt-4 space-y-6">
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono-tech text-[13px] font-semibold text-[#111214]">
                        2025/11 - 2026/8
                      </span>
                      <span className="text-[14px] font-bold text-[#111214]">UI 设计师</span>
                      <span className="text-[14px] font-bold text-[#111214]">
                        深圳市两步路信息有限公司
                      </span>
                    </div>
                    <div className="mt-2 space-y-1.5 text-[13.8px] leading-[1.82] text-[#3a3d45]">
                      <p>
                        <strong className="text-[#111214]">【负责】</strong>
                        主导两步路 App 8.12 至 9.2 多个版本的设计迭代，涵盖 3D 地图、运动热力图、会员体系及社区动态发布。参与需求评审、设计交付与版本验收，支持华为、小红书等合作项目。
                      </p>
                      <p>
                        <strong className="text-[#111214]">【成果】</strong>
                        围绕平台社区化运营目标，主导首页及核心模块改版，重构信息架构与视觉层级，将首页从工具入口聚合页改为社区信息流。独立完成 2025 年度总结 H5、活动 SaaS 小程序、星盾智能设备配套小程序及鸿蒙定制运动组件设计，推进深色模式适配，整理跨平台设计规范与可复用组件。
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono-tech text-[13px] font-semibold text-[#111214]">
                        2021/9 - 2024/5
                      </span>
                      <span className="text-[14px] font-bold text-[#111214]">
                        产品经理 &amp; UI 设计师
                      </span>
                      <span className="text-[14px] font-bold text-[#111214]">
                        深圳市瑞兆跨境科技信息有限公司
                      </span>
                    </div>
                    <div className="mt-2 space-y-1.5 text-[13.8px] leading-[1.82] text-[#3a3d45]">
                      <p>
                        <strong className="text-[#111214]">【负责】</strong>
                        统筹黄金与美妆批发产品的规划和体验设计，协调 6 人设计团队，建立组件库与团队知识库。
                      </p>
                      <p>
                        <strong className="text-[#111214]">【成果】</strong>
                        参与建设 6 款产品，累计覆盖 40 万+ B 端注册用户，主力产品年营收超千万元。主导黄金相册从 0 到 1 落地，推动金价小程序两周上线，半年累计用户超 3 万。
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono-tech text-[13px] font-semibold text-[#111214]">
                        2020/7 - 2021/8
                      </span>
                      <span className="text-[14px] font-bold text-[#111214]">
                        UI 设计师 &amp; 产品助理
                      </span>
                      <span className="text-[14px] font-bold text-[#111214]">
                        深圳市新育智能科技有限公司
                      </span>
                    </div>
                    <div className="mt-2 space-y-1.5 text-[13.8px] leading-[1.82] text-[#3a3d45]">
                      <p>
                        <strong className="text-[#111214]">【负责】</strong>
                        承担智慧校园移动端、Web 管理后台及智能终端的界面设计，参与需求分析与交付。
                      </p>
                      <p>
                        <strong className="text-[#111214]">【成果】</strong>
                        完成智慧食堂、智能零售等 10 余个功能模块设计，产品落地 40 余所中小学校。
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* 三、精选项目 */}
              <section className="mt-8">
                <h3 className="border-b border-black/[0.08] pb-2 text-[17px] font-bold text-[#111214]">
                  三、精选项目
                </h3>

                <div className="mt-4 space-y-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono-tech text-[13px] font-semibold text-[#111214]">
                          2025/11 - 2026/8
                        </span>
                        <span className="text-[14px] font-bold text-[#111214]">UI 设计</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenProject('trail', 'p1-07')}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#e8faef] px-2.5 py-1 text-[12.5px] font-semibold text-[#15804f] transition hover:bg-[#d3f6e1]"
                      >
                        <span>两步路 App｜首页与频道改版</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 space-y-1.5 text-[13.8px] leading-[1.82] text-[#3a3d45]">
                      <p>
                        <strong className="text-[#111214]">【背景】</strong>
                        平台希望通过首页带动社区内容浏览。原首页以工具入口为主，路线和户外经验难被发现，但老用户仍需要快速进入地图、记录运动。
                      </p>
                      <p>
                        <strong className="text-[#111214]">【取舍】</strong>
                        将首页主体改为社区信息流，同时为常用工具保留独立入口。用频道承接有明确兴趣的用户，让随手浏览和按主题查找内容都能从首页开始。
                      </p>
                      <p>
                        <strong className="text-[#111214]">【设计】</strong>
                        重新安排频道、工具与动态卡片的视觉层级，统一不同类型内容的阅读顺序和互动位置，让用户浏览路线分享时也能快速找到运动工具。
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono-tech text-[13px] font-semibold text-[#111214]">
                          2024/7 - 2024/12
                        </span>
                        <span className="text-[14px] font-bold text-[#111214]">
                          UI设计＆产品经理
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenProject('collab')}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#ffecee] px-2.5 py-1 text-[12.5px] font-semibold text-[#c5304a] transition hover:bg-[#ffdbe0]"
                      >
                        <span>小红书达人合作项目管理平台</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2 text-[13.8px] leading-[1.82] text-[#3a3d45]">
                      负责达人库与项目管理模块设计，按提报、寄样、审稿等阶段组织任务，让品牌方和服务商能同时跟进多位达人的合作进度。
                    </p>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono-tech text-[13px] font-semibold text-[#111214]">
                          2023/8 - 2024/5
                        </span>
                        <span className="text-[14px] font-bold text-[#111214]">
                          UI设计＆产品经理
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenProject('gold')}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#fff6dc] px-2.5 py-1 text-[12.5px] font-semibold text-[#b27b10] transition hover:bg-[#ffedc0]"
                      >
                        <span>黄金相册｜商家私域推广工具</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 space-y-1.5 text-[13.8px] leading-[1.82] text-[#3a3d45]">
                      <p>
                        <strong className="text-[#111214]">【问题】</strong>
                        水贝黄金代购依赖微信笔记推品，整理商品耗时，分享后也难判断客户对哪些款式感兴趣。
                      </p>
                      <p>
                        <strong className="text-[#111214]">【方案】</strong>
                        主导产品规划与体验设计，支持从「小猪找金」同步商品，以店铺金价海报吸引客户进入相册，再通过浏览、转发和加购数据帮助商家识别意向款式。
                      </p>
                      <p>
                        <strong className="text-[#111214]">【成果】</strong>
                        单篇商品笔记浏览量突破 10 万，单个用户累计分享金价海报超过 700 次。
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono-tech text-[13px] font-semibold text-[#111214]">
                          2021/12 - 2022/6
                        </span>
                        <span className="text-[14px] font-bold text-[#111214]">
                          UI设计＆产品经理
                        </span>
                      </div>
                      <span className="rounded-md bg-[#e8f8ed] px-2.5 py-1 text-[12.5px] font-semibold text-[#1c7c46]">
                        小猪全球汇｜美妆批发供需平台
                      </span>
                    </div>
                    <div className="mt-2 space-y-1.5 text-[13.8px] leading-[1.82] text-[#3a3d45]">
                      <p>
                        <strong className="text-[#111214]">【方案】</strong>
                        针对商家依赖微信群发、逐条录入成本高的问题，按原有群发格式设计批量发布流程，并通过资质认证与评价帮助商家筛选交易对象。
                      </p>
                      <p>
                        <strong className="text-[#111214]">【成果】</strong>
                        平台累计专业用户超 5 万，认证商家超 600 家，日发布商品超 2,000 件，会员与广告模块年收入超 30 万元。
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* 四、教育背景 */}
              <section className="mt-8">
                <h3 className="border-b border-black/[0.08] pb-2 text-[17px] font-bold text-[#111214]">
                  四、教育背景
                </h3>
                <div className="mt-4 space-y-3 text-[14px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech text-[13px] font-semibold text-[#111214]">
                      2023/9 - 2025/6
                    </span>
                    <span className="font-semibold text-[#111214]">广东培正学院（全日制本科）</span>
                    <span className="rounded-md bg-[#fdebf3] px-2.5 py-0.5 text-[12.5px] font-medium text-[#b8326a]">
                      视觉传达设计
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech text-[13px] font-semibold text-[#111214]">
                      2017/9 - 2020/6
                    </span>
                    <span className="font-semibold text-[#111214]">江门职业技术学院（大专）</span>
                    <span className="rounded-md bg-[#fdebf3] px-2.5 py-0.5 text-[12.5px] font-medium text-[#b8326a]">
                      金融管理
                    </span>
                  </div>
                </div>
              </section>
            </motion.article>

            {/* Right Sticky Sidebar: WeChat QR + Direct PDF Download */}
            <aside className="space-y-4 xl:sticky xl:top-[132px]">
              <div className="rounded-[22px] border border-black/[0.07] bg-white p-5 shadow-sm">
                <div className="text-[13.5px] font-semibold text-[#111214]">微信扫码联系</div>
                <p className="mt-1 text-[12px] text-[#71717a]">欢迎面试沟通与项目合作</p>

                <div className="mt-3.5 overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-2">
                  <img
                    src="assets/wechat-qr.jpg"
                    alt="翁泽吟微信二维码"
                    className="mx-auto w-full max-w-[210px] rounded-xl object-contain"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy('wechat-side', 'wwwengzeyin')}
                  className="mt-3 flex w-full cursor-pointer items-center justify-between rounded-xl bg-[#f4f4f5] px-3.5 py-2.5 text-[12.5px] font-medium text-[#111214] transition hover:bg-[#e8e8ec]"
                >
                  <span className="font-mono-tech">wwwengzeyin</span>
                  <span className="inline-flex items-center gap-1 text-[11.5px] text-[#52525b]">
                    {copied === 'wechat-side' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#14b875]" />
                        已复制
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        复制微信号
                      </>
                    )}
                  </span>
                </button>
              </div>

              <div className="rounded-[22px] border border-black/[0.07] bg-white p-5 shadow-sm">
                <div className="text-[13.5px] font-semibold text-[#111214]">附件下载</div>
                <p className="mt-1 text-[12px] leading-relaxed text-[#71717a]">
                  原版高清排版 PDF 简历，方便转发面试官或归档。
                </p>
                <a
                  href="assets/resume-wengzeyin-2026.pdf"
                  download="翁泽吟-UIUX设计师-2026简历.pdf"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#111214] px-4 py-2.5 text-[13px] font-medium text-white transition hover:bg-[#1549cd]"
                >
                  <Download className="h-4 w-4" />
                  <span>下载原版 PDF</span>
                </a>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
