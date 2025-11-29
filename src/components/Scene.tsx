import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { StarField } from './StarField';
import { useUniverseStore } from '../store/useUniverseStore';
import { THEMES } from '../lib/themes';

interface SceneProps {
  children?: ReactNode;
}

function AuroraDust({ tint }: { tint: string }) {
  const material = useRef<THREE.ShaderMaterial>(null);

  useFrame((_state, delta) => {
    if (material.current) {
      material.current.uniforms.uTime.value += delta * 0.2;
    }
  });

  return (
    <mesh position={[0, 0, -20]}>
      <planeGeometry args={[180, 120]} />
      <shaderMaterial
        ref={material}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{
          uTime: { value: 0 },
          uTint: { value: new THREE.Color(tint) },
        }}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform vec3 uTint;
          varying vec2 vUv;

          float noise(vec2 p) {
            return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
          }

          void main() {
            vec2 uv = vUv * 2.0 - 1.0;
            float gradient = smoothstep(1.2, 0.0, length(uv));
            float shimmer = noise(vec2(uv.x * 2.0, uv.y * 4.0 + uTime));
            float glow = gradient * (0.3 + shimmer * 0.3);
            gl_FragColor = vec4(uTint, glow * 0.6);
          }
        `}
      />
    </mesh>
  );
}

function AtmosphereVeil({ color }: { color: string }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -10, 0]}>
      <planeGeometry args={[400, 400]} />
      <meshBasicMaterial color={color} transparent opacity={0.08} />
    </mesh>
  );
}

function ParallaxField({
  quality,
  theme,
}: {
  quality: 'low' | 'medium' | 'high';
  theme: (typeof THEMES)[keyof typeof THEMES];
}) {
  const group = useRef<THREE.Group>(null);

  useFrame(({ mouse }) => {
    if (!group.current) return;
    group.current.rotation.y = mouse.x * 0.08;
    group.current.rotation.x = mouse.y * 0.04;
  });

  return (
    <group ref={group}>
      <StarField quality={quality} color={theme.starColor} accent={theme.starGlow} variant="far" />
      <StarField quality={quality} color={theme.starGlow} accent="#ffffff" variant="near" />
      <AuroraDust tint={theme.starGlow} />
    </group>
  );
}

export function Scene({ children }: SceneProps) {
  const { theme, visualQuality } = useUniverseStore();
  const currentTheme = THEMES[theme] || THEMES['midnight'];

  return (
    <div className={`absolute inset-0 z-0 transition-all duration-1000 ${currentTheme.bgClass}`}>
      <Canvas camera={{ position: [0, 0, 15], fov: 45 }} gl={{ alpha: true }}>
        <Suspense fallback={null}>
          <fog attach="fog" args={[currentTheme.fogColor, 12, 55]} />
          <ambientLight intensity={0.45} />
          <directionalLight position={[5, 10, 4]} intensity={0.3} color={currentTheme.starGlow} />
          <ParallaxField quality={visualQuality} theme={currentTheme} />
          <AtmosphereVeil color={currentTheme.fogColor} />
          {children}
          <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.3} />
        </Suspense>
      </Canvas>
      <div
        className="pointer-events-none absolute inset-0 opacity-40 mix-blend-screen"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.25), transparent 45%), radial-gradient(circle at 80% 10%, rgba(255,255,255,0.2), transparent 35%)',
        }}
      />
    </div>
  );
}
