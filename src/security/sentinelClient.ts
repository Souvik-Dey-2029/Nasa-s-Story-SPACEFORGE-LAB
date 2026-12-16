/**
 * Sentinel Client Telemetry & Behavioral Anti-Agent Engine
 * Passively observes interaction entropy (mouse curvature, scroll cadence)
 * and dispatches lightweight telemetry to the Sentinel Security Gateway.
 */

interface TelemetryState {
  mouseMovements: number;
  lastPositions: Array<{ x: number; y: number; time: number }>;
  directionChanges: number;
  scrollEvents: number;
  hasWebdriver: boolean;
  sessionId: string;
}

/**
 * Retrieves an existing persistent session ID for this browser or creates a new one.
 * Uses localStorage first so that multiple tabs share the same monitored session bucket,
 * preventing duplicate session counts from the same browser.
 */
export function getSentinelSessionId(): string {
  if (typeof window === 'undefined') return 'ssr-session';
  try {
    let sid = window.localStorage.getItem('sentinel_sid');
    if (!sid) {
      sid = window.sessionStorage.getItem('sentinel_sid');
    }
    if (!sid) {
      sid = 'ses_' + Math.random().toString(36).substring(2, 12) + '_' + Date.now().toString(36);
    }
    try { window.localStorage.setItem('sentinel_sid', sid); } catch {}
    try { window.sessionStorage.setItem('sentinel_sid', sid); } catch {}
    return sid;
  } catch {
    return 'mem_' + Math.random().toString(36).substring(2, 10);
  }
}

export function initSentinelClient(): () => void {
  if (typeof window === 'undefined') return () => {};

  const state: TelemetryState = {
    mouseMovements: 0,
    lastPositions: [],
    directionChanges: 0,
    scrollEvents: 0,
    hasWebdriver: !!(navigator as any).webdriver,
    sessionId: getSentinelSessionId(),
  };

  const onMouseMove = (e: MouseEvent) => {
    state.mouseMovements++;
    const now = performance.now();
    state.lastPositions.push({ x: e.clientX, y: e.clientY, time: now });

    if (state.lastPositions.length > 5) {
      state.lastPositions.shift();
      // Calculate angle change to distinguish robotic linear motion from human curves
      const [p1, p2, p3] = state.lastPositions.slice(-3);
      if (p1 && p2 && p3) {
        const dx1 = p2.x - p1.x;
        const dy1 = p2.y - p1.y;
        const dx2 = p3.x - p2.x;
        const dy2 = p3.y - p2.y;
        const dot = dx1 * dx2 + dy1 * dy2;
        const mag1 = Math.hypot(dx1, dy1);
        const mag2 = Math.hypot(dx2, dy2);
        if (mag1 > 0 && mag2 > 0) {
          const cosTheta = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
          if (cosTheta < 0.95) {
            state.directionChanges++;
          }
        }
      }
    }
  };

  const onScroll = () => {
    state.scrollEvents++;
  };

  window.addEventListener('mousemove', onMouseMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });

  // Periodic low-bandwidth telemetry dispatch
  const dispatchTelemetry = () => {
    const totalPos = Math.max(1, state.mouseMovements);
    const entropy = Math.min(1, state.directionChanges / totalPos);

    const payload = {
      sessionId: state.sessionId,
      mouseMovements: state.mouseMovements,
      mouseEntropy: entropy,
      scrollEvents: state.scrollEvents,
      hasWebdriver: state.hasWebdriver,
      screenDimensions: {
        width: window.innerWidth,
        height: window.innerHeight,
      },
      timestamp: Date.now(),
    };

    fetch('/api/security/telemetry', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Sentinel-Session': state.sessionId,
      },
      body: JSON.stringify(payload),
    }).catch(() => {});
  };

  const intervalId = window.setInterval(dispatchTelemetry, 15000);

  // Send an initial handshake after 2 seconds
  const initialTimer = window.setTimeout(dispatchTelemetry, 2000);

  return () => {
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('scroll', onScroll);
    window.clearInterval(intervalId);
    window.clearTimeout(initialTimer);
  };
}

