import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import type { ConstellationTemplate } from '../lib/constellations';
import { useUniverseStore } from '../store/useUniverseStore';
import { THEMES } from '../lib/themes';

interface ConstellationProps {
  template: ConstellationTemplate;
}

function StarNode({ position, isSelected, hasMemory, isNext, onClick, themeColors }: { 
  position: [number, number, number], 
  id: string, 
  isSelected: boolean,
  hasMemory: boolean,
  isNext?: boolean,
  onClick: () => void,
  themeColors: { star: string, glow: string }
}) {
  const mesh = useRef<THREE.Mesh>(null!);
  const glow = useRef<THREE.Sprite>(null!);
  const starShape = useRef<THREE.Sprite>(null!);
  
  // Random initial phase for animation to prevent uniform movement
  const randomPhase = useMemo(() => Math.random() * Math.PI * 2, []);

  // Create star shape texture (Refined 4-pointed star '✦')
  const starTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 256, 256);
      
      const cx = 128;
      const cy = 128;
      const outerRadius = 100;
      const innerRadius = 15; // Sharper inner radius for elegance

      // Draw main 4-pointed star
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(
          cx + Math.cos(angle) * outerRadius,
          cy + Math.sin(angle) * outerRadius
        );
        ctx.quadraticCurveTo(
          cx, cy, 
          cx + Math.cos(angle + Math.PI/4) * innerRadius,
          cy + Math.sin(angle + Math.PI/4) * innerRadius
        );
      }
      ctx.closePath();
      
      // Soft, magical gradient
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, outerRadius);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
      gradient.addColorStop(0.1, 'rgba(255, 250, 240, 0.9)'); // Warm white
      gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.3)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      
      ctx.fillStyle = gradient;
      ctx.fill();
      
      // Add a secondary smaller star rotated 45 degrees for extra sparkle
      ctx.beginPath();
      const smallOuter = 40;
      const smallInner = 5;
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2 + Math.PI/4;
        ctx.lineTo(
          cx + Math.cos(angle) * smallOuter,
          cy + Math.sin(angle) * smallOuter
        );
        ctx.lineTo(
          cx + Math.cos(angle + Math.PI/4) * smallInner,
          cy + Math.sin(angle + Math.PI/4) * smallInner
        );
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fill();

      // Bright core
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  // Create a soft glow texture for the background
  const glowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    if (context) {
      const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
      gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.15)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  useFrame((state) => {
    if (mesh.current) {
      const time = state.clock.elapsedTime;
      
      // Gentle floating animation with random phase
      mesh.current.position.y = position[1] + Math.sin(time + position[0] + randomPhase) * 0.05;
      
      // Sophisticated Pulse effect
      const pulseSpeed = isNext ? 3 : 1;
      const pulseIntensity = isNext ? 0.15 : 0.05;
      const scale = 1 + Math.sin(time * pulseSpeed + randomPhase) * pulseIntensity;
      
      // Apply scale
      mesh.current.scale.setScalar(scale);
      
      if (starShape.current) {
        starShape.current.position.copy(mesh.current.position);
        
        // Refined sizing - smaller and cuter
        const baseSize = (isSelected || isNext) ? 2.0 : 1.2;
        starShape.current.scale.setScalar(baseSize * scale);
        
        // Gentle, dreamy rotation
        starShape.current.material.rotation = Math.sin(time * 0.5 + randomPhase) * 0.2;
      }

      if (glow.current) {
        glow.current.position.copy(mesh.current.position);
        const glowBase = (isSelected || isNext) ? 3.0 : 2.0;
        // Glow pulses slightly out of sync for organic feel
        const glowPulse = 1 + Math.sin(time * 2 + randomPhase) * 0.1;
        glow.current.scale.setScalar(glowBase * glowPulse);
      }
    }
  });

  // Magical Color Palette - Refined for Emotion
  // Selected: Pure Brilliance
  // Memory: "Heartbeat" Pink / Deep Rose - representing love and cherished moments
  // Next: "Hope" Blue / Ethereal Cyan - representing the future and discovery
  // Default: Theme Color
  const starColor = isSelected ? "#ffffff" : (hasMemory ? "#ff9eb5" : (isNext ? "#b3e5fc" : themeColors.star));
  const emissiveColor = isSelected ? "#ffffff" : (hasMemory ? "#ff5c8d" : (isNext ? "#4fc3f7" : themeColors.glow));
  const emissiveIntensity = isSelected || hasMemory || isNext ? 3.5 : 1.8;

  return (
    <group>
      {/* Core Star Sphere (Tiny, for physical presence) */}
      <mesh 
        ref={mesh} 
        position={position} 
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={() => document.body.style.cursor = 'pointer'}
        onPointerOut={() => document.body.style.cursor = 'auto'}
      >
        <sphereGeometry args={[0.08, 32, 32]} />
        <meshStandardMaterial 
          color={starColor} 
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          toneMapped={false}
        />
      </mesh>

      {/* The '✦' Star Shape Sprite */}
      <sprite ref={starShape} position={position}>
        <spriteMaterial 
          map={starTexture} 
          color={starColor} 
          transparent 
          opacity={hasMemory ? 1 : 0.9} 
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Soft Glow Background Sprite - Enhanced for atmosphere */}
      <sprite ref={glow} position={position}>
        <spriteMaterial 
          map={glowTexture} 
          color={hasMemory ? "#ffc1cc" : starColor} 
          transparent 
          opacity={hasMemory ? 0.6 : 0.4} 
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      
      {/* Label */}
      <Html position={[position[0], position[1] - 0.6, position[2]]} center>
        <div className={`text-[10px] tracking-[0.2em] transition-all duration-700 font-light ${isSelected || hasMemory || isNext ? 'text-white opacity-90 blur-none scale-110' : 'text-white/30 opacity-0 blur-[2px] scale-90'}`}>
          {hasMemory ? 'MEMORY' : (isNext ? 'NEXT' : '')}
        </div>
      </Html>
    </group>
  );
}

export function Constellation({ template }: ConstellationProps) {
  const { activeStarId, setActiveStarId, memories, voyagerProgress, isVoyagerActive, theme } = useUniverseStore();
  const currentTheme = THEMES[theme] || THEMES['midnight'];

  // Create lines data
  const lines = useMemo(() => {
    const segments: { start: [number, number, number], end: [number, number, number], id: string }[] = [];
    
    template.stars.forEach((star, index) => {
      // In Voyager mode, only process stars that are unlocked
      if (isVoyagerActive && index >= voyagerProgress) return;

      star.connections.forEach(targetId => {
        const targetIndex = template.stars.findIndex(s => s.id === targetId);
        const target = template.stars[targetIndex];
        
        // Avoid duplicate lines (only draw if target index is greater)
        if (targetIndex < index) return;

        // Only draw line if target is also unlocked (or if we are in creator mode)
        if (target && (!isVoyagerActive || targetIndex < voyagerProgress)) {
          segments.push({
            start: star.position,
            end: target.position,
            id: `${star.id}-${target.id}`
          });
        }
      });
    });
    return segments;
  }, [template, voyagerProgress, isVoyagerActive]);

  return (
    <group>
      {/* Stars */}
      {template.stars.map((star, index) => {
        const hasMemory = memories.some(m => m.id === star.id);
        
        // Visibility Logic for Voyager Mode
        // 0. Hidden: index > voyagerProgress
        // 1. Next to Unlock: index === voyagerProgress
        // 2. Unlocked: index < voyagerProgress
        
        const isVisible = !isVoyagerActive || index <= voyagerProgress;
        const isUnlocked = !isVoyagerActive || index < voyagerProgress;
        const isNext = isVoyagerActive && index === voyagerProgress;

        if (!isVisible) return null;

        return (
          <StarNode
            key={star.id}
            id={star.id}
            position={star.position}
            isSelected={activeStarId === star.id}
            hasMemory={isVoyagerActive ? isUnlocked : hasMemory}
            isNext={isNext}
            onClick={() => {
              if (isVoyagerActive) {
                if (isNext || isUnlocked) {
                  setActiveStarId(star.id);
                }
              } else {
                setActiveStarId(star.id);
              }
            }}
            themeColors={{ star: currentTheme.starColor, glow: currentTheme.starGlow }}
          />
        );
      })}

      {/* Connections */}
      {lines.map((line) => (
        <Line
          key={line.id}
          points={[line.start, line.end]}
          color={currentTheme.lineColor}
          opacity={isVoyagerActive ? 0.3 : 0.15}
          transparent
          lineWidth={1}
          dashed={!isVoyagerActive} // Dashed lines in creator mode for a "blueprint" feel
          dashScale={2}
          dashSize={0.5}
          gapSize={0.2}
        />
      ))}
      
      {/* Animated "Flow" lines for unlocked paths in Voyager mode */}
      {isVoyagerActive && lines.map((line) => (
        <Line
          key={`flow-${line.id}`}
          points={[line.start, line.end]}
          color={currentTheme.lineColor}
          opacity={0.6}
          transparent
          lineWidth={2}
        />
      ))}
    </group>
  );
}
