import { Signature } from './components/Signature';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { PROJECTS } from './data/projects';
import { RecordsWall } from './components/RecordsWall';
import { AboutPage } from './components/AboutPage';
import { ResumePage } from './components/ResumePage';
import { ContactModal } from './components/ContactModal';
import { CaseStudyReader } from './components/CaseStudyReader';
import { soundEngine } from './utils/soundEngine';

type MainTab = 'works' | 'about' | 'resume';

interface ParsedRoute {
  tab: MainTab;
  projectId: string | null;
  anchor?: string;
}

function parseHash(): ParsedRoute {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === 'works') return { tab: 'works', projectId: null };
  if (raw === 'about') return { tab: 'about', projectId: null };
  if (raw === 'resume') return { tab: 'resume', projectId: null };

  const [mode, id, anchor] = raw.split('/');
  if (mode === 'work' && id && PROJECTS.some((p) => p.id === id)) {
    return { tab: 'works', projectId: id, anchor };
  }
  if (/^(cover|login|journal|animal|mileage|thanks|p\d+-\d+)$/.test(mode)) {
    return { tab: 'works', projectId: 'trail', anchor: mode };
  }
  return { tab: 'works', projectId: null };
}

function getInitialNightMode(): boolean {
  try {
    const saved = localStorage.getItem('1yin-v3-night');
    if (saved === '1') return true;
    if (saved === '0') return false;
  } catch {
    // ignore
  }
  const hour = new Date().getHours();
  return hour >= 18 || hour < 7;
}

export function App() {
  const initialRoute = useMemo(() => parseHash(), []);
  const [activeTab, setActiveTab] = useState<MainTab>(initialRoute.tab);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(initialRoute.projectId);
  const [initialAnchor, setInitialAnchor] = useState<string | undefined>(initialRoute.anchor);
  const [contactOpen, setContactOpen] = useState(false);
  const [isNight, setIsNight] = useState<boolean>(getInitialNightMode);
  const [soundOn, setSoundOn] = useState(true);

  const activeProject = useMemo(
    () => PROJECTS.find((p) => p.id === activeProjectId) ?? null,
    [activeProjectId]
  );

  useEffect(() => {
    soundEngine.enabled = soundOn;
  }, [soundOn]);

  useEffect(() => {
    const unlock = () => {
      if (soundEngine.enabled) soundEngine.unlock();
    };
    window.addEventListener('pointerdown', unlock, { passive: true, once: true });
    window.addEventListener('keydown', unlock, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    if (activeProject) {
      document.title = `${activeProject.name} · 翁泽吟的设计作品集 2026`;
    } else if (activeTab === 'about') {
      document.title = '个人介绍 · 翁泽吟 1yin.';
    } else if (activeTab === 'resume') {
      document.title = '个人简历 · 翁泽吟 1yin.';
    } else {
      document.title = '翁泽吟 · 1YIN RECORDS · 作品集 2026';
    }
  }, [activeProject, activeTab]);

  useEffect(() => {
    const onHash = () => {
      const parsed = parseHash();
      setActiveTab(parsed.tab);
      setActiveProjectId(parsed.projectId);
      setInitialAnchor(parsed.anchor);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const toggleNight = useCallback(() => {
    setIsNight((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('1yin-v3-night', next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const navigateTab = useCallback((tab: MainTab) => {
    setActiveProjectId(null);
    setInitialAnchor(undefined);
    setActiveTab(tab);
    window.history.pushState(null, '', `#${tab}`);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const openProjectInstant = useCallback((projectId: string, anchor?: string) => {
    if (!PROJECTS.some((p) => p.id === projectId)) return;
    setActiveProjectId(projectId);
    setInitialAnchor(anchor);
    const hash = anchor ? `#work/${projectId}/${anchor}` : `#work/${projectId}`;
    window.history.pushState(null, '', hash);
  }, []);

  const closeReader = useCallback(() => {
    setActiveProjectId(null);
    setInitialAnchor(undefined);
    window.history.pushState(null, '', `#${activeTab}`);
  }, [activeTab]);

  // Determine whether top nav sits over light or dark surface
  const isLightSurface = activeTab === 'resume' || (activeTab === 'works' && !isNight);

  return (
    <div
      className={
        isLightSurface
          ? 'min-h-screen bg-[#f1f0ec] text-[#151619]'
          : 'min-h-screen bg-[#121316] text-white'
      }
    >
      {/* Ultra-Minimal Frameless Top Navigation (Zero heavy box/shadow, blends effortlessly into the pegboard!) */}
      {!activeProject && (
        <header data-mast=""
          className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
            activeTab === 'works'
              ? 'bg-transparent'
              : isLightSurface
                ? 'bg-[#fafafa]/88 backdrop-blur-md'
                : 'bg-[#11151c]/82 backdrop-blur-md'
          }`}
        >
          <div className="mx-auto flex h-[60px] max-w-[1260px] items-center justify-between gap-3 px-5 sm:px-8">
            {/* Left Brand Lockup */}
            <button
              type="button"
              onClick={() => navigateTab('works')}
              className="flex cursor-pointer items-center gap-2.5 text-left"
              aria-label="返回 1YIN RECORDS 首页"
            >
              <Signature/>
              <span className="byline">UI/UX Designer</span>
            </button>

            {/* Center Minimal Text Tabs (No heavy pill box or shadow!) */}
            <nav aria-label="主导航" className="flex items-center gap-5 sm:gap-7">
              {[
                { id: 'works' as const, label: 'Index' },
                { id: 'about' as const, label: 'About' },
                { id: 'resume' as const, label: 'Résumé' }
              ].map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id} aria-current={active?"page":undefined}
                    type="button"
                    onPointerEnter={() => {
                      if (item.id === 'about') void import('./components/LanyardCard3D');
                    }}
                    onClick={() => navigateTab(item.id)}
                    className={`relative cursor-pointer py-1 text-[13.5px] transition-colors duration-300 ${
                      active
                        ? isLightSurface
                          ? 'font-semibold text-[#151619]'
                          : 'font-semibold text-white'
                        : isLightSurface
                          ? 'text-[#151619]/52 hover:text-[#151619]'
                          : 'text-white/52 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="absolute -bottom-1 left-1/2 h-[4px] w-[4px] -translate-x-1/2 rounded-full bg-[#5089ff]" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Subtle Actions: PDF Resume, Contact, ASMR Audio Toggle */}
            <div className="flex items-center gap-3 sm:gap-4">
              <button type="button" className="get-in-touch" onClick={()=>setContactOpen(true)}>Contact ↗</button>
              <button
                type="button"
                onClick={() => {
                  const next = !soundOn;
                  setSoundOn(next);
                  soundEngine.enabled = next;
                  if (next) soundEngine.playSwitchClick(true);
                }}
                title={soundOn ? '关闭微音效' : '开启 ASMR 微音效'}
                aria-label={soundOn ? '关闭微音效' : '开启 ASMR 微音效'}
                className={`grid h-8 w-8 cursor-pointer place-items-center rounded-full transition-colors ${
                  isLightSurface
                    ? 'text-[#151619]/60 hover:bg-black/6 hover:text-[#151619]'
                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                }`}
              >
                {soundOn ? <Volume2 className="h-4 w-4 text-[#5089ff]" /> : <VolumeX className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Views (unmounted while CaseStudyReader is open to prevent PDF iframe bleed) */}
      {!activeProject && (
        <main className={activeTab === 'works' ? '' : 'pt-[var(--mast-h,80px)]'}>
          {activeTab === 'works' && (
            <RecordsWall
              isNight={isNight}
              onToggleNight={toggleNight}
              onOpenProject={openProjectInstant}
              onOpenAbout={() => navigateTab('about')}
            />
          )}

          {activeTab === 'about' && (
            <AboutPage
              onOpenResume={() => navigateTab('resume')}
              onOpenContact={() => setContactOpen(true)}
            />
          )}

          {activeTab === 'resume' && <ResumePage onOpenProject={openProjectInstant} />}
        </main>
      )}

      {/* Contact + WeChat QR Modal */}
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />

      {/* Instant-Open Native Case Study Reader (Uncropped Full-Width, Zero Extra Text) */}
      <AnimatePresence>
        {activeProject && (
          <CaseStudyReader
            key={activeProject.id}
            project={activeProject}
            allProjects={PROJECTS}
            initialAnchor={initialAnchor}
            onBack={closeReader}
            onSwitchProject={(id) => openProjectInstant(id)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
