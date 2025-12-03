import * as THREE from 'three';
import { CONFIG } from '../constants';

// Helper to get a random point inside a sphere
export const getRandomSpherePoint = (radius: number): THREE.Vector3 => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
};

// Helper to get a point on a cone surface (The Tree)
// volumeDistribution: higher value = more particles at the bottom
export const getTreePoint = (height: number, maxRadius: number, volumeDistribution = 1.5): THREE.Vector3 => {
  // We want more points at the bottom (y=0). 
  // Using a power function on the random variable biases the distribution.
  // rand^k where k > 1 pushes values towards 0.
  const rand = Math.random();
  const yNormalized = Math.pow(rand, volumeDistribution); 
  const y = yNormalized * height; 

  // Radius at this height (linear taper)
  // We can make the skirt slightly flared by using a power on the radius factor too, but linear is usually fine for pine trees
  const rAtHeight = (1 - (y / height)) * maxRadius;
  
  // Random angle
  const angle = Math.random() * Math.PI * 2;
  
  // Create volume inside cone, biased towards surface for better silhouette
  const rRandom = Math.sqrt(Math.random());
  const r = rRandom * rAtHeight; 

  // Center the tree vertically
  return new THREE.Vector3(
    Math.cos(angle) * r,
    y - height / 2, 
    Math.sin(angle) * r
  );
};

// Generate data for Ornaments
export const generateOrnamentData = (count: number): any[] => {
  return new Array(count).fill(0).map((_, i) => {
    // Bias ornaments slightly more to the bottom than foliage for a "heavy" look
    const treePos = getTreePoint(CONFIG.TREE_HEIGHT, CONFIG.TREE_RADIUS * 0.9, 1.8);
    const scatterPos = getRandomSpherePoint(CONFIG.SCATTER_RADIUS);
    
    // Slight offset to prevent clipping on the tree surface
    treePos.y += 0.5;

    return {
      scatter: scatterPos,
      tree: treePos,
      rotation: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
      scale: 0.5 + Math.random() * 0.8,
    };
  });
};