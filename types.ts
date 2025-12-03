import * as THREE from 'three';

export enum TreeMode {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE',
}

export interface DualPosition {
  scatter: THREE.Vector3;
  tree: THREE.Vector3;
  rotation: THREE.Euler;
  scale: number;
}

export interface OrnamentData {
  id: number;
  type: 'box' | 'sphere';
  positionData: DualPosition;
  color: THREE.Color;
}