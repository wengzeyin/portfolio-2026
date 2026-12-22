import { useCallback, useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';

export interface ProjectPillItem {
  label: string;
  bg: string;
  text: string;
}

const PILLS: ProjectPillItem[] = [
  { label: '智能售货机硬件', bg: '#174ad0', text: '#f3f6ff' },
  { label: '多个学校系统', bg: '#e5e9e7', text: '#161b18' },
  { label: '资源互换平台', bg: '#e5e9e7', text: '#161b18' },
  { label: '景区项目改版探索', bg: '#e5e9e7', text: '#161b18' },
  { label: '达人任务管理后台', bg: '#5d6562', text: '#eef2f0' },
  { label: '智能穿搭镜硬件', bg: '#5a6360', text: '#e8eeeb' },
  { label: '达人名片工具', bg: '#e5e9e7', text: '#161b18' },
  { label: '户外软件工具', bg: '#174ad0', text: '#f3f6ff' },
  { label: '私域笔记工具', bg: '#174ad0', text: '#f3f6ff' }
];

const WALL_THICKNESS = 90;
const FIXED_STEP = 1000 / 60;

export function GravityPills() {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const pillElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [dropVersion, setDropVersion] = useState(0);
  const [grabbing, setGrabbing] = useState(false);

  const triggerRedrop = useCallback(() => {
    setDropVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;

    const getBounds = () => {
      const rect = arena.getBoundingClientRect();
      return {
        w: Math.max(240, Math.round(rect.width)),
        h: Math.max(180, Math.round(rect.height))
      };
    };

    let { w, h } = getBounds();

    const engine = Matter.Engine.create({
      enableSleeping: true,
      gravity: { x: 0, y: 1.25, scale: 0.001 },
      positionIterations: 12,
      velocityIterations: 10
    });
    const world = engine.world;

    const createWalls = (bw: number, bh: number) => {
      const opts: Matter.IChamferableBodyDefinition = {
        isStatic: true,
        restitution: 0.08,
        friction: 0.85,
        frictionStatic: 1.0,
        label: 'wall'
      };
      const inset = 6;
      return [
        // Floor
        Matter.Bodies.rectangle(bw / 2, bh - inset + WALL_THICKNESS / 2, bw + WALL_THICKNESS * 2, WALL_THICKNESS, opts),
        // Ceiling
        Matter.Bodies.rectangle(bw / 2, inset - WALL_THICKNESS / 2, bw + WALL_THICKNESS * 2, WALL_THICKNESS, opts),
        // Left wall
        Matter.Bodies.rectangle(inset - WALL_THICKNESS / 2, bh / 2, WALL_THICKNESS, bh + WALL_THICKNESS * 2, opts),
        // Right wall
        Matter.Bodies.rectangle(bw - inset + WALL_THICKNESS / 2, bh / 2, WALL_THICKNESS, bh + WALL_THICKNESS * 2, opts)
      ];
    };

    let walls = createWalls(w, h);
    Matter.Composite.add(world, walls);

    const sizes = PILLS.map((_, i) => {
      const el = pillElsRef.current[i];
      const pw = el ? Math.max(64, Math.ceil(el.offsetWidth)) : 108;
      const ph = el ? Math.max(28, Math.ceil(el.offsetHeight)) : 32;
      return { pw, ph };
    });

    const bodies: (Matter.Body | null)[] = new Array(PILLS.length).fill(null);
    const rendered = PILLS.map(() => ({ x: -9999, y: -9999, a: 999 }));
    const spawnTimers: number[] = [];

    const laneFractions = [0.22, 0.76, 0.49, 0.27, 0.73, 0.46, 0.24, 0.74, 0.5];
    const initialAngles = [-0.06, 0.07, -0.03, 0.05, -0.06, 0.08, -0.04, 0.06, -0.05];

    const wakeAll = () => {
      for (const b of bodies) {
        if (b && b.isSleeping) Matter.Sleeping.set(b, false);
      }
    };

    const spawnPill = (idx: number) => {
      const { pw, ph } = sizes[idx];
      const padX = pw / 2 + 10;
      const rawX = w * laneFractions[idx] + ((idx % 3) - 1) * 8;
      const x = Math.max(padX, Math.min(w - padX, rawX));
      const y = ph / 2 + 10;

      const body = Matter.Bodies.rectangle(x, y, pw + 2, ph + 2, {
        chamfer: { radius: Math.min(10, Math.floor(ph / 2) - 2) },
        restitution: 0.12,
        friction: 0.78,
        frictionStatic: 1.0,
        frictionAir: 0.028,
        density: 0.0024,
        slop: 0.015,
        sleepThreshold: 22,
        angle: initialAngles[idx],
        label: `pill-${idx}`
      });

      Matter.Body.setVelocity(body, {
        x: (idx % 2 === 0 ? 1 : -1) * 0.35,
        y: 1.3
      });

      bodies[idx] = body;
      Matter.Composite.add(world, body);
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      PILLS.forEach((_, idx) => spawnPill(idx));
      for (let step = 0; step < 120; step++) {
        Matter.Engine.update(engine, FIXED_STEP);
      }
    } else {
      PILLS.forEach((_, idx) => {
        const el = pillElsRef.current[idx];
        if (el) el.style.opacity = '0';
        const t = window.setTimeout(() => {
          wakeAll();
          spawnPill(idx);
          const node = pillElsRef.current[idx];
          if (node) node.style.opacity = '1';
        }, 70 + idx * 95);
        spawnTimers.push(t);
      });
    }

    let activePointerId: number | null = null;
    let dragConstraint: Matter.Constraint | null = null;
    let draggedBody: Matter.Body | null = null;
    let lastPt = { x: 0, y: 0 };
    let prevPt = { x: 0, y: 0 };

    const getLocalPoint = (e: PointerEvent) => {
      const rect = arena.getBoundingClientRect();
      return {
        x: Math.max(16, Math.min(w - 16, e.clientX - rect.left)),
        y: Math.max(16, Math.min(h - 16, e.clientY - rect.top))
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const pt = getLocalPoint(e);
      const activeBodies = bodies.filter((b): b is Matter.Body => b !== null);
      const hits = Matter.Query.point([...activeBodies].reverse(), pt);
      const hit = hits[0];
      if (!hit) return;

      e.preventDefault();
      wakeAll();
      activePointerId = e.pointerId;
      draggedBody = hit;
      lastPt = pt;
      prevPt = pt;
      setGrabbing(true);

      try {
        arena.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }

      const localOffset = {
        x: (pt.x - hit.position.x) * 0.3,
        y: (pt.y - hit.position.y) * 0.3
      };
      dragConstraint = Matter.Constraint.create({
        pointA: { x: pt.x, y: pt.y },
        bodyB: hit,
        pointB: localOffset,
        stiffness: 0.22,
        damping: 0.18,
        length: 0
      });
      Matter.Composite.add(world, dragConstraint);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== activePointerId || !dragConstraint) return;
      const pt = getLocalPoint(e);
      prevPt = lastPt;
      lastPt = pt;
      dragConstraint.pointA = { x: pt.x, y: pt.y };
      wakeAll();
    };

    const releaseDrag = (e?: PointerEvent) => {
      if (e && e.pointerId !== activePointerId) return;
      if (dragConstraint) {
        Matter.Composite.remove(world, dragConstraint);
        dragConstraint = null;
      }
      if (draggedBody) {
        const vx = Math.max(-12, Math.min(12, (lastPt.x - prevPt.x) * 0.65));
        const vy = Math.max(-12, Math.min(12, (lastPt.y - prevPt.y) * 0.65));
        Matter.Body.setVelocity(draggedBody, { x: vx, y: vy });
        draggedBody = null;
      }
      if (activePointerId !== null) {
        try {
          if (arena.hasPointerCapture(activePointerId)) {
            arena.releasePointerCapture(activePointerId);
          }
        } catch {
          // ignore
        }
      }
      activePointerId = null;
      setGrabbing(false);
    };

    arena.addEventListener('pointerdown', onPointerDown);
    arena.addEventListener('pointermove', onPointerMove);
    arena.addEventListener('pointerup', releaseDrag);
    arena.addEventListener('pointercancel', releaseDrag);
    arena.addEventListener('lostpointercapture', releaseDrag);

    const ro = new ResizeObserver(() => {
      const next = getBounds();
      if (Math.abs(next.w - w) < 2 && Math.abs(next.h - h) < 2) return;
      w = next.w;
      h = next.h;
      Matter.Composite.remove(world, walls);
      walls = createWalls(w, h);
      Matter.Composite.add(world, walls);
      wakeAll();
      bodies.forEach((b, idx) => {
        if (!b) return;
        const { pw, ph } = sizes[idx];
        const cx = Math.max(pw / 2 + 8, Math.min(w - pw / 2 - 8, b.position.x));
        const cy = Math.max(ph / 2 + 8, Math.min(h - ph / 2 - 8, b.position.y));
        Matter.Body.setPosition(b, { x: cx, y: cy });
      });
    });
    ro.observe(arena);

    // Fixed-timestep accumulator + sleep stabilization = silky motion & 0.00px tremor at rest!
    let rafId = 0;
    let lastTime = performance.now();
    let acc = 0;

    const tick = (now: number) => {
      const frameDelta = Math.min(48, Math.max(0, now - lastTime));
      lastTime = now;
      acc += frameDelta;

      let steps = 0;
      while (acc >= FIXED_STEP && steps < 3) {
        Matter.Engine.update(engine, FIXED_STEP);
        acc -= FIXED_STEP;
        steps++;
      }

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        const el = pillElsRef.current[i];
        if (!b || !el) continue;

        const { pw, ph } = sizes[i];

        // Only rescue a body if it somehow escaped far outside the wall bounds (never fights resting contacts!)
        if (b.position.x < -12 || b.position.x > w + 12 || b.position.y < -12 || b.position.y > h + 12) {
          Matter.Body.setPosition(b, {
            x: Math.max(pw / 2 + 10, Math.min(w - pw / 2 - 10, b.position.x)),
            y: Math.max(ph / 2 + 10, Math.min(h - ph / 2 - 10, b.position.y))
          });
          Matter.Body.setVelocity(b, { x: 0, y: 0 });
        }

        // Dampen micro-velocity so bodies enter clean sleep without shivering
        if (!b.isSleeping && b !== draggedBody) {
          const speed = Math.hypot(b.velocity.x, b.velocity.y);
          if (speed > 16) {
            const scale = 16 / speed;
            Matter.Body.setVelocity(b, { x: b.velocity.x * scale, y: b.velocity.y * scale });
          } else if (speed < 0.14 && Math.abs(b.angularVelocity) < 0.008) {
            Matter.Body.setVelocity(b, { x: b.velocity.x * 0.72, y: b.velocity.y * 0.72 });
            Matter.Body.setAngularVelocity(b, b.angularVelocity * 0.65);
          }
        }

        const tx = b.position.x - pw / 2;
        const ty = b.position.y - ph / 2;
        const prev = rendered[i];
        // Deadband suppresses sub-pixel shivering while keeping smooth 60fps motion during falls & drags
        if (
          Math.abs(tx - prev.x) > 0.18 ||
          Math.abs(ty - prev.y) > 0.18 ||
          Math.abs(b.angle - prev.a) > 0.0025
        ) {
          prev.x = tx;
          prev.y = ty;
          prev.a = b.angle;
          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${b.angle.toFixed(3)}rad)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      spawnTimers.forEach(clearTimeout);
      ro.disconnect();
      arena.removeEventListener('pointerdown', onPointerDown);
      arena.removeEventListener('pointermove', onPointerMove);
      arena.removeEventListener('pointerup', releaseDrag);
      arena.removeEventListener('pointercancel', releaseDrag);
      arena.removeEventListener('lostpointercapture', releaseDrag);
      Matter.Composite.clear(world, false);
      Matter.Engine.clear(engine);
    };
  }, [dropVersion]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 px-6 pt-5 pb-2">
        <h2 className="whitespace-nowrap text-[18px] font-bold tracking-[-0.02em] text-white sm:text-[20px]">
          我做过的项目类型
        </h2>
        <button
          type="button"
          onClick={triggerRedrop}
          title="点击重新重力掉落"
          className="font-mono-tech shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10.5px] text-white/55 transition hover:border-white/25 hover:text-white/90"
        >
          可拖拽 · 重落
        </button>
      </div>

      <div
        ref={arenaRef}
        className={`relative min-h-[214px] flex-1 w-full select-none overflow-hidden touch-none ${
          grabbing ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {PILLS.map((pill, idx) => (
          <div
            key={pill.label}
            ref={(el) => {
              pillElsRef.current[idx] = el;
            }}
            style={{
              backgroundColor: pill.bg,
              color: pill.text,
              left: 0,
              top: 0,
              transform: 'translate3d(-999px, -999px, 0)'
            }}
            className="pointer-events-none absolute whitespace-nowrap rounded-xl px-3 py-1.5 text-[12.5px] font-semibold leading-snug shadow-[0_6px_14px_rgba(0,0,0,0.28)] ring-1 ring-white/10 will-change-transform"
          >
            {pill.label}
          </div>
        ))}
      </div>
    </div>
  );
}
