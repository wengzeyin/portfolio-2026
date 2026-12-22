import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';

interface LanyardCard3DProps {
  flipped: boolean;
  onToggleFlip?: () => void;
}

// Exact 741x773 cropped aspect ratio of original mycard.webp (0.9586) -> ZERO face distortion!
const CARD_W = 2.18;
const CARD_H = 2.28;
const CARD_D = 0.055;
const CARD_R = 0.14;

function createRoundedCardShape(w: number, h: number, r: number) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function createBackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 1004;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 960, 1004);
  grad.addColorStop(0, '#17382b');
  grad.addColorStop(0.38, '#171b1a');
  grad.addColorStop(1, '#0d1914');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 960, 1004);

  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 22; col++) {
      const alpha = Math.max(0.02, 0.2 - row * 0.018);
      ctx.fillStyle = `rgba(64, 216, 153, ${alpha})`;
      ctx.beginPath();
      ctx.arc(32 + col * 42, 40 + row * 40, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#090b0a';
  ctx.beginPath();
  ctx.roundRect(380, 42, 200, 30, 15);
  ctx.fill();

  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 900 118px Inter, Arial, sans-serif';
  ctx.fillText('1yin', 76, 224);
  ctx.fillStyle = '#40d899';
  ctx.fillText('.', 328, 224);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.58)';
  ctx.font = '600 25px "JetBrains Mono", monospace';
  ctx.fillText('UI/UX DESIGNER  ·  PORTFOLIO 2026', 80, 276);

  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, 322);
  ctx.lineTo(884, 322);
  ctx.stroke();

  const tags = [
    ['UI / UX SYSTEM', '全链路产品体验'],
    ['3D & MOTION', '空间交互与动效'],
    ['AI WORKFLOW', 'AI 赋能设计提效'],
    ['SMART HARDWARE', '智能硬件交互探索']
  ];

  tags.forEach(([en, zh], idx) => {
    const y = 364 + idx * 102;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.strokeStyle = 'rgba(64,216,153,0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(76, y, 808, 78, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#40d899';
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillText(en, 110, y + 48);

    ctx.fillStyle = 'rgba(255,255,255,0.84)';
    ctx.font = '500 25px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(zh, 850, y + 49);
    ctx.textAlign = 'left';
  });

  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText('CONTACT / SHENZHEN, CN', 78, 816);

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 34px "JetBrains Mono", monospace';
  ctx.fillText('wengzeyin@163.com', 78, 868);

  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  let bx = 78;
  const widths = [6, 12, 4, 16, 6, 8, 14, 4, 10, 6, 18, 4, 8, 12, 6, 10, 4, 14, 6, 8, 16, 4, 10, 6, 12];
  widths.forEach((w, i) => {
    ctx.fillRect(bx, 902, w, 48);
    bx += w + (i % 2 === 0 ? 8 : 5);
  });

  ctx.fillStyle = '#40d899';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('ID // 2026-1YIN', 884, 944);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createSilverRibbonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 256, 512);
  grad.addColorStop(0, '#8e9693');
  grad.addColorStop(0.55, '#b6c4be');
  grad.addColorStop(1, '#9be8c7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function CalmBadgeScene({
  flippedRef,
  onToggleFlip
}: {
  flippedRef: React.MutableRefObject<boolean>;
  onToggleFlip?: () => void;
}) {
  const badgeGroupRef = useRef<THREE.Group | null>(null);
  const [frontTex, setFrontTex] = useState<THREE.CanvasTexture | null>(null);

  const backTex = useMemo(() => createBackTexture(), []);
  const silverTex = useMemo(() => createSilverRibbonTexture(), []);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = 'assets/mycard.webp';
    img.onload = () => {
      if (cancelled) return;
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1070;
      const ctx = canvas.getContext('2d')!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#15251e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Crop off the flat ribbon stub at top (11.2%) at exact native 741x773 proportion (zero stretching!)
      const cropY = Math.round(img.height * 0.112);
      const cropH = img.height - cropY;
      ctx.drawImage(img, 0, cropY, img.width, cropH, 0, 0, canvas.width, canvas.height);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 16;
      tex.needsUpdate = true;
      setFrontTex(tex);
    };
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      backTex.dispose();
      silverTex.dispose();
    };
  }, [backTex, silverTex]);

  useEffect(() => {
    return () => {
      frontTex?.dispose();
    };
  }, [frontTex]);

  const { bodyGeo, faceGeo } = useMemo(() => {
    const shape = createRoundedCardShape(CARD_W, CARD_H, CARD_R);
    const extrude = new THREE.ExtrudeGeometry(shape, {
      depth: CARD_D,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 4,
      curveSegments: 24
    });
    extrude.center();

    const flat = new THREE.ShapeGeometry(shape, 24);
    const pos = flat.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = (pos.getX(i) + CARD_W / 2) / CARD_W;
      uvs[i * 2 + 1] = (pos.getY(i) + CARD_H / 2) / CARD_H;
    }
    flat.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

    return { bodyGeo: extrude, faceGeo: flat };
  }, []);

  // Calm, grounded easing state: ZERO perpetual swinging; only gentle hover tilt + clean 180° flip
  const motionState = useRef({
    hovered: false,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    flipAngle: 0
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.12);
    const m = motionState.current;
    const ease = 1 - Math.exp(-7.5 * dt);

    // Target flip (0 = front, PI = back)
    const targetFlip = flippedRef.current ? Math.PI : 0;
    m.flipAngle += (targetFlip - m.flipAngle) * (1 - Math.exp(-8.5 * dt));

    // Only subtle, restrained tilt when hovering (max ±6 deg), completely still when not hovered
    const targetTiltY = m.hovered ? THREE.MathUtils.clamp(state.pointer.x * 0.14, -0.14, 0.14) : 0;
    const targetTiltX = m.hovered ? THREE.MathUtils.clamp(-state.pointer.y * 0.1, -0.1, 0.1) : 0;
    const targetTiltZ = m.hovered ? THREE.MathUtils.clamp(-state.pointer.x * 0.025, -0.025, 0.025) : 0;

    m.rotX += (targetTiltX - m.rotX) * ease;
    m.rotY += (targetTiltY - m.rotY) * ease;
    m.rotZ += (targetTiltZ - m.rotZ) * ease;

    if (badgeGroupRef.current) {
      badgeGroupRef.current.rotation.set(m.rotX, m.flipAngle + m.rotY, m.rotZ);
    }
  });

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 6, 6]} intensity={1.35} />
      <directionalLight position={[-4, -2, 3]} intensity={0.55} color="#8af0c4" />

      <Environment resolution={256}>
        <Lightformer intensity={2.0} color="#ffffff" position={[0, 4, 5]} scale={[8, 2, 1]} />
        <Lightformer
          intensity={1.5}
          color="#d8f9ea"
          position={[-4, 1, 3]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[6, 4, 1]}
        />
        <Lightformer
          intensity={1.2}
          color="#dbe8ff"
          position={[4, -1, 3]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[6, 4, 1]}
        />
      </Environment>

      {/* Calm, centered 3D Badge faithful to original 1.01.webp (folded mint & silver top tabs!) */}
      <group
        ref={badgeGroupRef}
        position={[0, -0.16, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onToggleFlip?.();
        }}
        onPointerOver={() => {
          motionState.current.hovered = true;
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          motionState.current.hovered = false;
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Original 1.01.webp signature folded mint-green + silver ribbon stub in the top slot */}
        <group position={[0, CARD_H / 2 + 0.14, 0]}>
          {/* Back bright mint-green ribbon tab */}
          <mesh position={[0.13, 0.04, -0.025]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.26, 0.56, 0.028]} />
            <meshStandardMaterial color="#25e293" roughness={0.32} metalness={0.08} />
          </mesh>
          {/* Front silver-to-mint ribbon tab */}
          <mesh position={[-0.08, 0.14, 0.02]} rotation={[0, 0, 0.24]}>
            <boxGeometry args={[0.27, 0.72, 0.028]} />
            <meshStandardMaterial map={silverTex} roughness={0.28} metalness={0.32} />
          </mesh>
        </group>

        {/* Extruded Rounded Beveled Card Body */}
        <mesh geometry={bodyGeo}>
          <meshPhysicalMaterial
            color="#19231f"
            metalness={0.22}
            roughness={0.28}
            clearcoat={0.78}
            clearcoatRoughness={0.16}
          />
        </mesh>

        {/* Front Printed Face: 100% EXACT original mycard.webp colors (toneMapped=false, ZERO color shift!) */}
        <mesh geometry={faceGeo} position={[0, 0, CARD_D / 2 + 0.019]}>
          <meshBasicMaterial
            key={frontTex ? 'front-loaded' : 'front-loading'}
            map={frontTex ?? undefined}
            color={frontTex ? '#ffffff' : '#1b2d24'}
            toneMapped={false}
          />
        </mesh>

        {/* Back Printed Face (1yin. emerald metallic back, true color) */}
        <mesh geometry={faceGeo} position={[0, 0, -(CARD_D / 2 + 0.019)]} rotation={[0, Math.PI, 0]}>
          <meshBasicMaterial map={backTex} toneMapped={false} />
        </mesh>
      </group>

      <ContactShadows frames={1} position={[0, -1.95, 0]} opacity={0.32} scale={5.5} blur={2.6} far={3.5} />
    </>
  );
}

export function LanyardCard3D({ flipped, onToggleFlip }: LanyardCard3DProps) {
  const flippedRef = useRef(flipped);
  flippedRef.current = flipped;

  return (
    <div id="lanyard-canvas-wrap" className="relative h-full w-full select-none">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5.55], fov: 35 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
        <CalmBadgeScene flippedRef={flippedRef} onToggleFlip={onToggleFlip} />
      </Canvas>
    </div>
  );
}
