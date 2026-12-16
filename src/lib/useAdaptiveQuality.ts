import { useState, useEffect } from 'react';
import {
  adaptivePerformance,
  type PerformanceStatus,
  type QualityTier,
  type QualityPreference,
  type TierConfig,
} from './AdaptivePerformanceManager';

export function useAdaptiveQuality() {
  const [status, setStatus] = useState<PerformanceStatus>(() => adaptivePerformance.getStatus());

  useEffect(() => {
    return adaptivePerformance.subscribe((newStatus) => {
      setStatus(newStatus);
    });
  }, []);

  return {
    tier: status.tier as QualityTier,
    preference: status.preference as QualityPreference,
    config: status.config as TierConfig,
    fps: status.fps,
    avgFrameTimeMs: status.avgFrameTimeMs,
    isMobile: status.isMobile,
    setPreference: (pref: QualityPreference) => adaptivePerformance.setPreference(pref),
  };
}
