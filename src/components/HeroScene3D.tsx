import {Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {Canvas, useFrame, useThree} from '@react-three/fiber';
import {ContactShadows, Float, RoundedBox, Sparkles} from '@react-three/drei';
import * as THREE from 'three';
import {BookOpen, Calculator, Headphones, Laptop, Package} from 'lucide-react';
import {useReducedMotion} from '../hooks/useReducedMotion';

function hasWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl'));
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component<{fallback: ReactNode; children: ReactNode}, {hasError: boolean}> {
  state = {hasError: false};
  static getDerivedStateFromError() {
    return {hasError: true};
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function FloatingBooks({position}: {position: [number, number, number]}) {
  return (
    <Float speed={1.6} rotationIntensity={0.45} floatIntensity={0.7}>
      <group position={position} rotation={[0.18, -0.35, 0.1]}>
        <RoundedBox args={[1.3, 0.24, 1.7]} radius={0.04} castShadow receiveShadow>
          <meshStandardMaterial color="#1d4ed8" roughness={0.35} metalness={0.2} />
        </RoundedBox>
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[1.22, 0.18, 1.62]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
        </mesh>
        <RoundedBox args={[1.15, 0.22, 1.5]} position={[0.08, 0.26, -0.05]} rotation={[0, 0.28, 0]} radius={0.04} castShadow>
          <meshStandardMaterial color="#7c3aed" roughness={0.35} metalness={0.25} />
        </RoundedBox>
        <RoundedBox args={[1.0, 0.18, 1.35]} position={[-0.06, 0.48, 0.05]} rotation={[0, -0.22, 0]} radius={0.04} castShadow>
          <meshStandardMaterial color="#0ea5e9" roughness={0.3} metalness={0.3} />
        </RoundedBox>
      </group>
    </Float>
  );
}

function FloatingLaptop({position}: {position: [number, number, number]}) {
  return (
    <Float speed={1.4} rotationIntensity={0.35} floatIntensity={0.65}>
      <group position={position} rotation={[0.25, -0.5, -0.08]}>
        {/* Base */}
        <RoundedBox args={[1.85, 0.09, 1.28]} radius={0.03} castShadow receiveShadow>
          <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.8} />
        </RoundedBox>
        {/* Keyboard glow */}
        <mesh position={[0, 0.05, 0.05]}>
          <boxGeometry args={[1.5, 0.01, 0.72]} />
          <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.22} />
        </mesh>
        {/* Screen lid */}
        <group position={[0, 0.62, -0.62]} rotation={[-0.25, 0, 0]}>
          <RoundedBox args={[1.85, 1.2, 0.06]} radius={0.03} castShadow>
            <meshStandardMaterial color="#0f172a" roughness={0.25} metalness={0.85} />
          </RoundedBox>
          <mesh position={[0, 0, 0.035]}>
            <planeGeometry args={[1.7, 1.06]} />
            <meshStandardMaterial
              color="#0284c7"
              emissive="#38bdf8"
              emissiveIntensity={0.65}
              roughness={0.15}
            />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

function FloatingCalculator({position}: {position: [number, number, number]}) {
  return (
    <Float speed={1.9} rotationIntensity={0.55} floatIntensity={0.75}>
      <group position={position} rotation={[-0.2, 0.4, 0.22]}>
        <RoundedBox args={[0.72, 1.18, 0.14]} radius={0.05} castShadow>
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0.34, 0.075]}>
          <planeGeometry args={[0.56, 0.28]} />
          <meshStandardMaterial color="#0c4a6e" emissive="#38bdf8" emissiveIntensity={0.55} />
        </mesh>
        {[-0.18, 0, 0.18].map((x, ix) =>
          [-0.02, -0.2, -0.38].map((y, iy) => (
            <mesh key={`${ix}-${iy}`} position={[x, y, 0.075]}>
              <boxGeometry args={[0.13, 0.11, 0.03]} />
              <meshStandardMaterial
                color={ix === 2 && iy === 2 ? '#8b5cf6' : '#334155'}
                roughness={0.4}
              />
            </mesh>
          )),
        )}
      </group>
    </Float>
  );
}

function FloatingHeadphones({position}: {position: [number, number, number]}) {
  return (
    <Float speed={1.7} rotationIntensity={0.5} floatIntensity={0.75}>
      <group position={position} rotation={[0.15, 0.55, -0.2]}>
        <mesh rotation={[0, 0, 0]} castShadow>
          <torusGeometry args={[0.52, 0.06, 16, 40, Math.PI]} />
          <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.75} />
        </mesh>
        <mesh position={[-0.52, -0.1, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 0.18, 24]} />
          <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.35} roughness={0.3} />
        </mesh>
        <mesh position={[0.52, -0.1, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 0.18, 24]} />
          <meshStandardMaterial color="#0f172a" emissive="#8b5cf6" emissiveIntensity={0.35} roughness={0.3} />
        </mesh>
      </group>
    </Float>
  );
}

function FloatingBackpack({position}: {position: [number, number, number]}) {
  return (
    <Float speed={1.35} rotationIntensity={0.35} floatIntensity={0.6}>
      <group position={position} rotation={[0.1, -0.4, 0.12]}>
        <RoundedBox args={[0.92, 1.15, 0.52]} radius={0.14} castShadow>
          <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.15} />
        </RoundedBox>
        <RoundedBox args={[0.72, 0.52, 0.2]} position={[0, -0.2, 0.28]} radius={0.08} castShadow>
          <meshStandardMaterial color="#3b82f6" roughness={0.45} metalness={0.25} />
        </RoundedBox>
        <mesh position={[0, 0.62, -0.05]}>
          <torusGeometry args={[0.18, 0.04, 12, 24, Math.PI]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.3} />
        </mesh>
      </group>
    </Float>
  );
}

function FloatingParcel({position}: {position: [number, number, number]}) {
  return (
    <Float speed={1.5} rotationIntensity={0.45} floatIntensity={0.6}>
      <group position={position} rotation={[0.28, 0.6, -0.14]}>
        <RoundedBox args={[0.92, 0.72, 0.92]} radius={0.04} castShadow receiveShadow>
          <meshStandardMaterial color="#c08b5c" roughness={0.78} metalness={0.05} />
        </RoundedBox>
        {/* Packaging tape strip */}
        <mesh position={[0, 0.365, 0]}>
          <boxGeometry args={[0.18, 0.015, 0.93]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.3} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.12, 0.468]}>
          <planeGeometry args={[0.32, 0.2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      </group>
    </Float>
  );
}

function CameraRig({scrollProgress}: {scrollProgress: number}) {
  const {camera, pointer} = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((_state, delta) => {
    target.set(
      pointer.x * 0.65,
      0.35 + pointer.y * 0.35 - scrollProgress * 1.1,
      6.9 + scrollProgress * 1.4,
    );
    camera.position.lerp(target, Math.min(1, delta * 3.5));
    camera.lookAt(0, -scrollProgress * 0.4, 0);
  });

  return null;
}

function FallbackHeroVisual() {
  return (
    <div className="glass-panel relative flex h-full min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-3xl p-8 text-center">
      <div className="grid grid-cols-3 gap-4">
        {[
          {Icon: BookOpen, label: 'Books'},
          {Icon: Laptop, label: 'Laptops'},
          {Icon: Headphones, label: 'Audio'},
          {Icon: Calculator, label: 'Calculators'},
          {Icon: Package, label: 'Gear'},
        ].map(({Icon, label}) => (
          <div
            key={label}
            className="flex flex-col items-center gap-2 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10"
          >
            <Icon className="size-7 text-cyan-glow" />
            <span className="font-mono text-[0.625rem] uppercase text-regolith/75">{label}</span>
          </div>
        ))}
      </div>
      <p className="mt-5 font-mono text-label uppercase text-regolith/55">
        Interactive Campus Gear Showcase
      </p>
    </div>
  );
}

export function HeroScene3D({scrollProgress = 0}: {scrollProgress?: number}) {
  const reduced = useReducedMotion();
  const [supported] = useState(() => hasWebGL());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Keeps lifecycle clean on route unmount
  }, []);

  if (reduced || !supported) {
    return <FallbackHeroVisual />;
  }

  return (
    <div ref={containerRef} className="relative h-[360px] w-full sm:h-[430px] lg:h-[520px]">
      <SceneErrorBoundary fallback={<FallbackHeroVisual />}>
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{position: [0, 0.35, 6.9], fov: 42}}
          gl={{antialias: true, alpha: true, powerPreference: 'high-performance'}}
        >
          <ambientLight intensity={0.65} />
          <directionalLight
            position={[5, 7, 5]}
            intensity={1.7}
            color="#e0f2fe"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <pointLight position={[-4, 2, 3]} intensity={1.8} color="#38bdf8" />
          <pointLight position={[4, -2, 2]} intensity={1.5} color="#8b5cf6" />

          <Suspense fallback={null}>
            <CameraRig scrollProgress={scrollProgress} />

            <FloatingLaptop position={[0.1, 0.25, 0.2]} />
            <FloatingBooks position={[-2.1, 0.75, -0.4]} />
            <FloatingHeadphones position={[2.1, 0.95, -0.3]} />
            <FloatingCalculator position={[-1.95, -1.05, 0.4]} />
            <FloatingBackpack position={[2.0, -0.95, -0.25]} />
            <FloatingParcel position={[0.15, -1.35, 0.6]} />

            <Sparkles count={48} scale={[8, 5, 4]} size={2.2} speed={0.35} color="#38bdf8" />
            <ContactShadows position={[0, -2.25, 0]} opacity={0.42} scale={10} blur={2.4} far={4} />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
