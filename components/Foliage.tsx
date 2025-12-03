import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { shaderMaterial } from '@react-three/drei';
import { CONFIG, COLORS } from '../constants';
import { getRandomSpherePoint, getTreePoint } from '../utils/geometry';
import { extend } from '@react-three/fiber';

// --- Shader Definition ---
// A custom material that interpolates positions in vertex shader for performance
const FoliageMaterial = shaderMaterial(
  {
    uTime: 0,
    uMix: 0, // 0 = Scatter, 1 = Tree
    uColorDeep: COLORS.EMERALD_DEEP,
    uColorLight: COLORS.EMERALD_LIGHT,
    uColorGold: COLORS.GOLD_METALLIC,
    uPixelRatio: 1,
  },
  // Vertex Shader
  `
    uniform float uTime;
    uniform float uMix;
    uniform float uPixelRatio;
    
    attribute vec3 aPositionScatter;
    attribute vec3 aPositionTree;
    attribute float aRandom;
    attribute float aSize;

    varying float vRandom;
    varying float vDepth;

    // Cubic bezier easing for smoother transition
    float easeInOutCubic(float x) {
      return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
    }

    void main() {
      vRandom = aRandom;
      
      // Smooth interpolation
      float t = easeInOutCubic(uMix);

      // Add some noise based on time
      vec3 posScatter = aPositionScatter;
      posScatter.y += sin(uTime + aRandom * 10.0) * 0.5; // Float in scatter mode
      
      vec3 posTree = aPositionTree;
      // Slight breathing in tree mode
      posTree *= 1.0 + sin(uTime * 2.0 + aRandom * 5.0) * 0.02;

      vec3 finalPos = mix(posScatter, posTree, t);

      vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      // Size attenuation
      gl_PointSize = aSize * uPixelRatio * (50.0 / -mvPosition.z);
      
      // Pass depth for color variance
      vDepth = finalPos.y;
    }
  `,
  // Fragment Shader
  `
    uniform vec3 uColorDeep;
    uniform vec3 uColorLight;
    uniform vec3 uColorGold;
    
    varying float vRandom;
    varying float vDepth;

    void main() {
      // Circular particle
      vec2 xy = gl_PointCoord.xy - vec2(0.5);
      float ll = length(xy);
      if(ll > 0.5) discard;

      // Color gradient based on depth and randomness
      vec3 color = mix(uColorDeep, uColorLight, vRandom);
      
      // Gold sparkles (Top 10% of particles are gold)
      if (vRandom > 0.9) {
        color = uColorGold;
      }

      // Soft edge glow
      float alpha = 1.0 - smoothstep(0.3, 0.5, ll);

      gl_FragColor = vec4(color, alpha);
      
      // Tone mapping fix (simple approximation)
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
);

extend({ FoliageMaterial });

interface FoliageProps {
  mode: number; // 0 or 1
}

export const Foliage: React.FC<FoliageProps> = ({ mode }) => {
  const materialRef = useRef<any>();
  
  // Generate geometry data once
  const { positionsTree, positionsScatter, randoms, sizes } = useMemo(() => {
    const count = CONFIG.FOLIAGE_COUNT;
    const pTree = new Float32Array(count * 3);
    const pScatter = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    const sz = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Use volumeDistribution 1.5 to bias points towards bottom
      const treePos = getTreePoint(CONFIG.TREE_HEIGHT, CONFIG.TREE_RADIUS, 1.5);
      const scatterPos = getRandomSpherePoint(CONFIG.SCATTER_RADIUS);
      
      pTree[i * 3] = treePos.x;
      pTree[i * 3 + 1] = treePos.y;
      pTree[i * 3 + 2] = treePos.z;

      pScatter[i * 3] = scatterPos.x;
      pScatter[i * 3 + 1] = scatterPos.y;
      pScatter[i * 3 + 2] = scatterPos.z;

      rnd[i] = Math.random();
      sz[i] = Math.random() * 0.5 + 0.5; // Size variation
    }
    
    return {
      positionsTree: pTree,
      positionsScatter: pScatter,
      randoms: rnd,
      sizes: sz
    };
  }, []);

  useFrame((state, delta) => {
    if (materialRef.current) {
      materialRef.current.uTime = state.clock.elapsedTime;
      materialRef.current.uPixelRatio = Math.min(window.devicePixelRatio, 2);
      
      // Smoothly interpolate uMix towards the target mode (0 or 1)
      const target = mode;
      const speed = 2.0 * delta;
      const current = materialRef.current.uMix;
      
      if (Math.abs(current - target) > 0.001) {
          materialRef.current.uMix += (target - current) * speed;
      } else {
          materialRef.current.uMix = target;
      }
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-aPositionTree"
          count={positionsTree.length / 3}
          array={positionsTree}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aPositionScatter"
          count={positionsScatter.length / 3}
          array={positionsScatter}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={randoms.length}
          array={randoms}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aSize"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      {/* @ts-ignore */}
      <foliageMaterial 
        ref={materialRef} 
        transparent 
        depthWrite={false} 
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};