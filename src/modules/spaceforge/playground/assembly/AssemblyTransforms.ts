import type { OpportunityAssemblyConfig } from './ComponentLibrary';

export interface WheelMountTransform {
  id: string;
  position: [number, number, number];
  side: -1 | 1;
  axleGroup: 'front' | 'middle' | 'rear';
}

/**
 * Computes calibrated wheel and suspension mounting transforms for Opportunity.
 * 4-wheel configuration removes the middle axle pair cleanly; 6-wheel restores it symmetrically.
 */
export function getOpportunityWheelMounts(config: OpportunityAssemblyConfig): WheelMountTransform[] {
  const wheelY = config.wheelRadiusM;
  const trackHalfWidth = 0.56;
  const frontZ = 0.54;
  const rearZ = -0.54;

  const mounts: WheelMountTransform[] = [
    { id: 'fl', position: [-trackHalfWidth, wheelY, frontZ], side: -1, axleGroup: 'front' },
    { id: 'fr', position: [trackHalfWidth, wheelY, frontZ], side: 1, axleGroup: 'front' },
    { id: 'rl', position: [-trackHalfWidth, wheelY, rearZ], side: -1, axleGroup: 'rear' },
    { id: 'rr', position: [trackHalfWidth, wheelY, rearZ], side: 1, axleGroup: 'rear' },
  ];

  if (config.wheelCount === 6) {
    mounts.push(
      { id: 'ml', position: [-trackHalfWidth * 1.04, wheelY, 0], side: -1, axleGroup: 'middle' },
      { id: 'mr', position: [trackHalfWidth * 1.04, wheelY, 0], side: 1, axleGroup: 'middle' }
    );
  }

  return mounts;
}
