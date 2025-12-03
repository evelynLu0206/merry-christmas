import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generateOrnamentData } from '../utils/geometry';
import { COLORS, CONFIG } from '../constants';

interface OrnamentsProps {
  mode: number; // 0 or 1
}

export const Ornaments: React.FC<OrnamentsProps> = ({ mode }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = CONFIG.ORNAMENT_COUNT;

  // Generate data
  const data = useMemo(() => generateOrnamentData(count), [count]);
  
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorAttribute = useMemo(() => new Float32Array(count * 3), [count]);

  // Initialize colors
  useLayoutEffect(() => {
    // BOXES PALETTE:
    // Mostly Forest Green and Red. Very few Gold boxes. Removed White.
    const colors = [
        COLORS.RED_VELVET, 
        COLORS.RED_VELVET,
        COLORS.GIFT_GREEN, 
        COLORS.GIFT_GREEN, 
        COLORS.GIFT_GREEN, 
        COLORS.GIFT_GREEN, // Increased green weight to replace white
        COLORS.GOLD_METALLIC // Very low weight
    ];
    
    for (let i = 0; i < count; i++) {
        const c = colors[Math.floor(Math.random() * colors.length)];
        c.toArray(colorAttribute, i * 3);
    }
    if (meshRef.current) {
        meshRef.current.geometry.setAttribute('color', new THREE.InstancedBufferAttribute(colorAttribute, 3));
    }
  }, [count, colorAttribute]);

  // Animation state tracking
  const currentMix = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Smooth transition
    const speed = 1.5 * delta;
    currentMix.current += (mode - currentMix.current) * speed;
    const t = currentMix.current;
    const ease = t * t * (3 - 2 * t);

    for (let i = 0; i < count; i++) {
      const { scatter, tree, rotation, scale } = data[i];

      const x = THREE.MathUtils.lerp(scatter.x, tree.x, ease);
      const y = THREE.MathUtils.lerp(scatter.y, tree.y, ease);
      const z = THREE.MathUtils.lerp(scatter.z, tree.z, ease);
      
      const floatFactor = (1 - ease); 
      const time = state.clock.elapsedTime;
      const floatY = Math.sin(time + i) * 2.0 * floatFactor;
      const rotateSpeed = floatFactor * 0.5 * delta;

      dummy.position.set(x, y + floatY, z);
      
      // Boxes rotate slowly
      dummy.rotation.x = rotation.x + time * rotateSpeed;
      dummy.rotation.y = rotation.y + time * rotateSpeed;
      dummy.rotation.z = rotation.z + time * rotateSpeed;
      
      dummy.scale.setScalar(scale);

      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      {/* Upgraded to Physical Material for better texture/sheen */}
      <meshPhysicalMaterial 
        vertexColors 
        roughness={0.4}       // Satin finish
        metalness={0.1}       // Low metalness for paper/fabric look
        clearcoat={0.8}       // High lacquer/gloss coating
        clearcoatRoughness={0.2} 
        reflectivity={0.5}
        envMapIntensity={1.5}
      />
    </instancedMesh>
  );
};

export const Baubles: React.FC<OrnamentsProps> = ({ mode }) => {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const count = Math.floor(CONFIG.ORNAMENT_COUNT * 0.8); // Fewer baubles than boxes
  
    const data = useMemo(() => generateOrnamentData(count), [count]);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const colorAttribute = useMemo(() => new Float32Array(count * 3), [count]);
  
    useLayoutEffect(() => {
      // BAUBLES PALETTE:
      // High Shine Gold and Emerald Light
      const colors = [COLORS.GOLD_METALLIC, COLORS.EMERALD_LIGHT, COLORS.RED_VELVET];
      for (let i = 0; i < count; i++) {
          const c = colors[Math.floor(Math.random() * colors.length)];
          c.toArray(colorAttribute, i * 3);
      }
      if (meshRef.current) {
          meshRef.current.geometry.setAttribute('color', new THREE.InstancedBufferAttribute(colorAttribute, 3));
      }
    }, [count, colorAttribute]);
  
    const currentMix = useRef(0);
  
    useFrame((state, delta) => {
      if (!meshRef.current) return;
  
      const speed = 1.2 * delta; 
      currentMix.current += (mode - currentMix.current) * speed;
      const t = currentMix.current;
      const ease = t * t * (3 - 2 * t);
  
      for (let i = 0; i < count; i++) {
        const { scatter, tree, scale } = data[i];
  
        // Offset baubles to sit slightly differently than boxes
        const x = THREE.MathUtils.lerp(scatter.x, tree.x * 1.1, ease);
        const y = THREE.MathUtils.lerp(scatter.y, tree.y, ease);
        const z = THREE.MathUtils.lerp(scatter.z, tree.z * 1.1, ease);
        
        const floatFactor = (1 - ease); 
        const time = state.clock.elapsedTime;
        const floatY = Math.cos(time * 0.5 + i) * 1.5 * floatFactor;
  
        dummy.position.set(x, y + floatY, z);
        dummy.rotation.set(0, 0, 0); 
        dummy.scale.setScalar(scale * 0.7); 
  
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
      }
      meshRef.current.instanceMatrix.needsUpdate = true;
    });
  
    return (
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial 
          vertexColors 
          roughness={0.05} 
          metalness={1.0} 
          envMapIntensity={2.0}
        />
      </instancedMesh>
    );
  };