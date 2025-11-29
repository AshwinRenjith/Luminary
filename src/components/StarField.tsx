import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type StarVariant = 'far' | 'near';

interface StarFieldProps {
  count?: number;
  radius?: number;
  color?: string;
  accent?: string;
  quality?: 'low' | 'medium' | 'high';
  variant?: StarVariant;
}

const QUALITY_MULTIPLIER: Record<'low' | 'medium' | 'high', number> = {
  low: 0.35,
  medium: 0.7,
  high: 1,
};

const VARIANT_SCALE: Record<StarVariant, number> = {
  far: 1,
  near: 0.55,
};

export function StarField({
  count = 4000,
  radius = 120,
  color = '#fdf2f8',
  accent = '#fcd34d',
  quality = 'high',
  variant = 'far',
}: StarFieldProps) {
  const pointsRef = useRef<THREE.Points>(null!);
  const materialRef = useRef<THREE.ShaderMaterial>(null!);

  const totalStars = Math.max(
    200,
    Math.floor(count * QUALITY_MULTIPLIER[quality] * VARIANT_SCALE[variant])
  );

  const { positions, sizes, twinkles } = useMemo(() => {
    const positionArray = new Float32Array(totalStars * 3);
    const sizeArray = new Float32Array(totalStars);
    const twinkleArray = new Float32Array(totalStars);

    for (let i = 0; i < totalStars; i++) {
      const sphericalRadius = radius * Math.cbrt(Math.random());
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);

      positionArray[i * 3] = sphericalRadius * Math.sin(phi) * Math.cos(theta);
      positionArray[i * 3 + 1] = sphericalRadius * Math.sin(phi) * Math.sin(theta);
      positionArray[i * 3 + 2] = sphericalRadius * Math.cos(phi);

      sizeArray[i] = THREE.MathUtils.randFloat(0.4, variant === 'near' ? 1.7 : 1.1);
      twinkleArray[i] = THREE.MathUtils.randFloat(0.8, 2.5);
    }

    return { positions: positionArray, sizes: sizeArray, twinkles: twinkleArray };
  }, [totalStars, radius, variant]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uAccent: { value: new THREE.Color(accent) },
      uVariant: { value: variant === 'near' ? 1.5 : 1 },
    }),
    [color, accent, variant]
  );

  useFrame((_state, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta / (variant === 'near' ? 15 : 40);
      pointsRef.current.rotation.x += delta / (variant === 'near' ? 18 : 60);
    }

    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += delta;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-aSize"
          args={[sizes, 1]}
        />
        <bufferAttribute
          attach="attributes-aTwinkle"
          args={[twinkles, 1]}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={`
          attribute float aSize;
          attribute float aTwinkle;
          varying float vTwinkle;
          varying float vDepth;

          uniform float uVariant;

          void main() {
            vTwinkle = aTwinkle;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vDepth = -mvPosition.z;
            gl_PointSize = aSize * uVariant * (120.0 / max(0.1, -mvPosition.z));
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform vec3 uColor;
          uniform vec3 uAccent;
          varying float vTwinkle;
          varying float vDepth;

          void main() {
            vec2 uv = gl_PointCoord - 0.5;
            float dist = length(uv);
            float softness = smoothstep(0.5, 0.0, dist);
            float sparkle = 0.6 + 0.4 * sin((uTime * vTwinkle) + vDepth * 0.02);
            float halo = smoothstep(0.25, 0.0, dist);
            vec3 colorMix = mix(uColor, uAccent, halo * 0.8);
            gl_FragColor = vec4(colorMix, softness * sparkle);
          }
        `}
      />
    </points>
  );
}
