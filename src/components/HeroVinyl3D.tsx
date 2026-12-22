import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';

interface HeroVinyl3DProps {
  isNight: boolean;
  dropping: boolean;
  spinBoost: number;
  onBoostSpin?: () => void;
}

const DISC_R = 1.62;
const HOLE_R = 0.068;
const DISC_THICKNESS = 0.058;

function createVinylGeometries() {
  // Annular circular shape with true physical center spindle hole!
  const shape = new THREE.Shape();
  shape.absarc(0, 0, DISC_R, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, HOLE_R, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const body = new THREE.ExtrudeGeometry(shape, {
    depth: DISC_THICKNESS,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 4,
    curveSegments: 96
  });
  body.center();

  // Planar circular UV-mapped face matching 1024x1024 hero-vinyl-side-a/b.webp 1:1
  const face = new THREE.ShapeGeometry(shape, 96);
  const pos = face.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) + DISC_R) / (DISC_R * 2);
    uvs[i * 2 + 1] = (pos.getY(i) + DISC_R) / (DISC_R * 2);
  }
  face.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

  return { bodyGeo: body, faceGeo: face };
}

function Vinyl3DScene({
  isNight,
  dropping,
  spinBoost,
  onBoostSpin
}: {
  isNight: boolean;
  dropping: boolean;
  spinBoost: number;
  onBoostSpin?: () => void;
}) {
  const outerGroupRef = useRef<THREE.Group | null>(null);
  const spinGroupRef = useRef<THREE.Group | null>(null);
  const [sideATex, setSideATex] = useState<THREE.Texture | null>(null);
  const [sideBTex, setSideBTex] = useState<THREE.Texture | null>(null);

  const { bodyGeo, faceGeo } = useMemo(() => createVinylGeometries(), []);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let disposed = false;
    let texA: THREE.Texture | null = null;
    let texB: THREE.Texture | null = null;

    loader.load('assets/hero-vinyl-side-a.webp', (t) => {
      if (disposed) {
        t.dispose();
        return;
      }
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      texA = t;
      setSideATex(t);
    });
    loader.load('assets/hero-vinyl-side-b.webp', (t) => {
      if (disposed) {
        t.dispose();
        return;
      }
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      texB = t;
      setSideBTex(t);
    });

    return () => {
      disposed = true;
      texA?.dispose();
      texB?.dispose();
    };
  }, []);

  const animRef = useRef({
    elapsed: 0,
    dropTime: 0,
    boostApplied: 0,
    extraSpinVel: 0,
    zSpin: 0,
    yOrbit: -0.35,
    ptrX: 0,
    ptrY: 0
  });

  useEffect(() => {
    if (spinBoost > animRef.current.boostApplied) {
      animRef.current.boostApplied = spinBoost;
      animRef.current.extraSpinVel += 7.5;
    }
  }, [spinBoost]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.08);
    const a = animRef.current;
    a.elapsed += dt;

    // Smooth cursor tracking
    const ease = 1 - Math.exp(-5.5 * dt);
    a.ptrX += (state.pointer.x - a.ptrX) * ease;
    a.ptrY += (state.pointer.y - a.ptrY) * ease;

    // Decay DJ spin boost smoothly
    a.extraSpinVel *= Math.exp(-2.8 * dt);

    if (dropping) {
      a.dropTime += dt;
      // Snappy gravity acceleration downward ("滑动就下落"!)
      const t = a.dropTime;
      const dropY = -13.5 * t * t - 1.4 * t;
      const scale = Math.max(0.42, 1 - t * 0.65);
      a.yOrbit += dt * 3.8;
      a.zSpin -= dt * 6.5;

      if (outerGroupRef.current) {
        outerGroupRef.current.position.set(0, dropY, -t * 1.8);
        outerGroupRef.current.rotation.set(0.32 + t * 1.45, a.yOrbit, 0);
        outerGroupRef.current.scale.setScalar(scale);
      }
      if (spinGroupRef.current) {
        spinGroupRef.current.rotation.z = a.zSpin;
      }
      return;
    }

    // Idle 3D Showcase Rotation:
    // - Smoothly glides faster across edge-on 90° angles so Side A (warm sunburst) & Side B (obsidian archive) stay prominent!
    // - Continuous gentle Z turntable spin so the graphic center label & real photographed grooves stay alive!
    const edgeFactor = Math.pow(Math.abs(Math.sin(a.yOrbit)), 2);
    a.yOrbit += dt * (0.36 + edgeFactor * 0.95);
    a.zSpin -= dt * (0.42 + a.extraSpinVel);

    const floatY = Math.sin(a.elapsed * 1.6) * 0.07;
    const tiltX = 0.24 - a.ptrY * 0.22;
    const tiltY = a.yOrbit + a.ptrX * 0.36;

    if (outerGroupRef.current) {
      outerGroupRef.current.position.set(0, floatY, 0);
      outerGroupRef.current.rotation.set(tiltX, tiltY, -a.ptrX * 0.06);
      outerGroupRef.current.scale.setScalar(1);
    }
    if (spinGroupRef.current) {
      spinGroupRef.current.rotation.z = a.zSpin;
    }
  });

  const faceOffset = DISC_THICKNESS / 2 + 0.015;

  return (
    <>
      <ambientLight intensity={isNight ? 0.65 : 0.9} />
      <directionalLight position={[4, 6, 6]} intensity={isNight ? 1.5 : 1.35} color="#fffaf0" />
      <directionalLight position={[-5, -2, 4]} intensity={0.75} color="#d8e4f2" />

      {/* Studio softbox reflections for realistic glossy black vinyl rim & clearcoat */}
      <Environment resolution={256}>
        <Lightformer intensity={2.4} color="#ffffff" position={[2, 5, 4]} scale={[10, 2.5, 1]} />
        <Lightformer
          intensity={1.6}
          color="#fff0d6"
          position={[-5, 2, 3]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[6, 5, 1]}
        />
        <Lightformer
          intensity={1.4}
          color="#dceaff"
          position={[5, -2, 3]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[6, 5, 1]}
        />
      </Environment>

      <group
        ref={outerGroupRef}
        onClick={(e) => {
          e.stopPropagation();
          onBoostSpin?.();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'grab';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'pointer';
        }}
      >
        <group ref={spinGroupRef}>
          {/* Beveled Glossy Black 3D Extruded Vinyl Slab (True 3D Thickness & Metallic Edge!) */}
          <mesh geometry={bodyGeo}>
            <meshPhysicalMaterial
              color="#101215"
              roughness={0.18}
              metalness={0.28}
              clearcoat={0.95}
              clearcoatRoughness={0.12}
            />
          </mesh>

          {/* Side A: Real Photographed Jet-Black Vinyl + Warm Sunburst Collector Label (Zero color washout!) */}
          <mesh geometry={faceGeo} position={[0, 0, faceOffset]}>
            <meshStandardMaterial
              key={sideATex ? 'a-ready' : 'a-wait'}
              map={sideATex ?? undefined}
              color="#ffffff"
              roughness={0.22}
              metalness={0.08}
              envMapIntensity={0.65}
              toneMapped={false}
            />
          </mesh>

          {/* Side B: Real Photographed Jet-Black Vinyl + Sleek Obsidian-Emerald Archive Label */}
          <mesh geometry={faceGeo} position={[0, 0, -faceOffset]} rotation={[0, Math.PI, 0]}>
            <meshStandardMaterial
              key={sideBTex ? 'b-ready' : 'b-wait'}
              map={sideBTex ?? undefined}
              color="#ffffff"
              roughness={0.22}
              metalness={0.08}
              envMapIntensity={0.65}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {/* Subtle grounded shadow beneath the floating 3D vinyl record */}
      {!dropping && (
        <ContactShadows
          position={[0, -1.86, 0]}
          opacity={isNight ? 0.45 : 0.24}
          scale={5.4}
          blur={2.8}
          far={3.8}
          frames={1}
        />
      )}
    </>
  );
}

export function HeroVinyl3D({ isNight, dropping, spinBoost, onBoostSpin }: HeroVinyl3DProps) {
  return (
    <div className="h-full w-full">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.04, 5.85], fov: 35 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
        <Vinyl3DScene
          isNight={isNight}
          dropping={dropping}
          spinBoost={spinBoost}
          onBoostSpin={onBoostSpin}
        />
      </Canvas>
    </div>
  );
}
