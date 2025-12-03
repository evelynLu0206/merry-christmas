import * as THREE from 'three';

export const COLORS = {
  EMERALD_DEEP: new THREE.Color('#002205'), // Deep foliage green
  EMERALD_LIGHT: new THREE.Color('#00ff55'), // Bright metallic shiny green (Baubles)
  GIFT_GREEN: new THREE.Color('#123524'), // Deep Matte Forest Green (Boxes) - Distinct from baubles
  GOLD_METALLIC: new THREE.Color('#FFD700'),
  GOLD_WARM: new THREE.Color('#FFC125'),
  RED_VELVET: new THREE.Color('#8a001a'),
  WHITE_GLOW: new THREE.Color('#FFFDD0'),
  SNOW_WHITE: new THREE.Color('#E8F1F2'),
  NIGHT_SKY: new THREE.Color('#050b14'),
};

export const CONFIG = {
  FOLIAGE_COUNT: 25000, 
  ORNAMENT_COUNT: 850, // Increased from 450 to 850 for denser packing
  TREE_HEIGHT: 15, 
  TREE_RADIUS: 6.5,
  SCATTER_RADIUS: 30, // Slightly wider scatter area
};