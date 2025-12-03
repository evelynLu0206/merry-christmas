import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Stars, Sparkles, Cloud } from '@react-three/drei';
import { EffectComposer, Bloom, ToneMapping, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { TreeMode } from '../types';
import { Foliage } from './Foliage';
import { Ornaments, Baubles } from './Ornaments';
import { COLORS, CONFIG } from '../constants';

interface ExperienceProps {
  mode: TreeMode;
}

const RotatingGroup: React.FC<{ children: React.ReactNode; active: boolean }> = ({ children, active }) => {
    const groupRef = useRef<THREE.Group>(null);
    useFrame((state, delta) => {
        if (groupRef.current && active) {
            groupRef.current.rotation.y += delta * 0.1;
        }
    });
    return <group ref={groupRef}>{children}</group>;
}

// Custom 5-Pointed Star Geometry
const StarTopper = ({ isTreeMode }: { isTreeMode: boolean }) => {
    const shape = useMemo(() => {
        const s = new THREE.Shape();
        const outerRadius = 0.8;
        const innerRadius = 0.38; 
        const numPoints = 5;
        
        for (let i = 0; i < numPoints * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (i / (numPoints * 2)) * Math.PI * 2;
            const x = Math.cos(angle + Math.PI / 2) * radius;
            const y = Math.sin(angle + Math.PI / 2) * radius;
            if (i === 0) s.moveTo(x, y);
            else s.lineTo(x, y);
        }
        s.closePath();
        return s;
    }, []);

    const extrudeSettings = useMemo(() => ({
        depth: 0.25,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.1,
        bevelSegments: 3
    }), []);

    return (
        // Adjusted Y position to sit perfectly on top (Tree height/2 + offset)
        <mesh position={[0, CONFIG.TREE_HEIGHT / 2 + 1.2, 0]} scale={isTreeMode ? 1.5 : 0}>
            <extrudeGeometry args={[shape, extrudeSettings]} />
            <meshStandardMaterial 
                color={COLORS.GOLD_METALLIC} 
                emissive={COLORS.GOLD_METALLIC}
                emissiveIntensity={3}
                roughness={0.1}
                metalness={1.0}
                toneMapped={false}
            />
        </mesh>
    );
}

const SnowFloor = () => {
    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -CONFIG.TREE_HEIGHT/2 - 2, 0]} receiveShadow>
            <planeGeometry args={[200, 200, 32, 32]} />
            <meshStandardMaterial 
                color={COLORS.SNOW_WHITE}
                roughness={1}
                metalness={0.0}
                displacementScale={2}
            />
        </mesh>
    );
};

const FallingSnow = () => {
    return (
        <>
            <Sparkles 
                count={2000} 
                scale={40} 
                size={4} 
                speed={0.5} 
                opacity={0.8} 
                color="#ffffff"
                position={[0, 10, 0]}
            />
            <Sparkles 
                count={1000} 
                scale={30} 
                size={8} 
                speed={0.2} 
                opacity={0.4} 
                color="#ccffff"
                position={[0, 5, 0]}
            />
        </>
    )
}

export const Experience: React.FC<ExperienceProps> = ({ mode }) => {
  const isTreeMode = mode === TreeMode.TREE_SHAPE;
  const modeValue = isTreeMode ? 1 : 0;

  return (
    <div className="w-full h-screen relative">
      <Canvas dpr={[1, 2]} gl={{ antialias: false, toneMapping: THREE.ReinhardToneMapping, toneMappingExposure: 1.5 }}>
        {/* Winter Night Sky Background */}
        <color attach="background" args={[COLORS.NIGHT_SKY.r, COLORS.NIGHT_SKY.g, COLORS.NIGHT_SKY.b]} />
        <fog attach="fog" args={[COLORS.NIGHT_SKY, 15, 60]} />

        <PerspectiveCamera makeDefault position={[0, -2, 35]} fov={50} />
        
        {/* Cinematic Lighting */}
        <ambientLight intensity={0.5} color="#88ccff" /> {/* Cool ambient light */}
        
        <spotLight 
          position={[10, 20, 10]} 
          angle={0.5} 
          penumbra={1} 
          intensity={200} 
          color={COLORS.GOLD_WARM} 
          castShadow 
        />
        
        <pointLight position={[-15, -5, -15]} intensity={150} color={COLORS.EMERALD_LIGHT} distance={50} />
        <pointLight position={[15, 5, -10]} intensity={150} color={COLORS.EMERALD_DEEP} distance={40} />
        <pointLight position={[0, -10, 10]} intensity={100} color="#00ff66" distance={30} />
        
        {/* Environment Reflections */}
        <Environment preset="city" />

        <RotatingGroup active={isTreeMode}>
            <Foliage mode={modeValue} />
            <Ornaments mode={modeValue} />
            <Baubles mode={modeValue} />
            <StarTopper isTreeMode={isTreeMode} />
        </RotatingGroup>

        <SnowFloor />
        <FallingSnow />
        
        {/* Background Stars */}
        <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />

        {/* Post Processing */}
        <EffectComposer disableNormalPass>
          <Bloom 
            luminanceThreshold={0.5}
            mipmapBlur 
            intensity={1.5} 
            radius={0.7}
          />
          <ToneMapping />
          <Vignette eskil={false} offset={0.1} darkness={0.6} />
        </EffectComposer>

        <OrbitControls 
            enablePan={false} 
            minDistance={10} 
            maxDistance={50} 
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.9} // Don't look under the floor
            autoRotate={isTreeMode}
            autoRotateSpeed={0.5}
            dampingFactor={0.05}
        />
      </Canvas>
    </div>
  );
};