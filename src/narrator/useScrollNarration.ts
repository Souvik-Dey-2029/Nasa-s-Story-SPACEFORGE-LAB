/**
 * Scroll Narration Synchronization Hook
 * Listens to master scroll progress and triggers narrator voiceover seamlessly.
 */

import { useEffect, useRef, useState } from 'react';
import { findActiveNarration, NarrationEntry } from './narrationRegistry';
import { narrationPlaybackController, NarrationStatus } from './NarrationPlaybackController';

export function useScrollNarration(scrollProgress: number, isInitiated: boolean) {
  const [status, setStatus] = useState<NarrationStatus>(() => narrationPlaybackController.getStatus());
  const lastActiveIdRef = useRef<string | null>(null);
  const lastActiveEntryRef = useRef<NarrationEntry | null>(null);
  const debounceTimerRef = useRef<number | null>(null);

  // Subscribe to playback status updates
  useEffect(() => {
    return narrationPlaybackController.subscribe((s) => {
      setStatus(s);
    });
  }, []);

  // Initialize playback on user initiation
  useEffect(() => {
    if (isInitiated) {
      narrationPlaybackController.init();
    }
  }, [isInitiated]);

  // Synchronize with scroll progress — zero-latency arrival trigger
  useEffect(() => {
    const effectiveInitiated = isInitiated || scrollProgress > 0.01;
    if (!effectiveInitiated) return;

    // Constantly prefetch upcoming audio clips ahead of scroll direction
    narrationPlaybackController.prefetchAhead(scrollProgress, 3);

    const active: NarrationEntry | null = findActiveNarration(scrollProgress);

    if (active) {
      // INSTANT TRIGGER: When scroll enters a new storytelling section that appears on UI,
      // begin playback immediately (0ms delay) so narration speaks as the text fades in!
      if (lastActiveIdRef.current !== active.id) {
        if (debounceTimerRef.current !== null) {
          window.clearTimeout(debounceTimerRef.current);
          debounceTimerRef.current = null;
        }
        lastActiveIdRef.current = active.id;
        lastActiveEntryRef.current = active;
        narrationPlaybackController.playNarration(active);
      }
    } else {
      // User is scrolling between narrative sections or resting at a transition:
      // DO NOT abruptly cut off the narrator! Allow him to finish telling the story smoothly.
      // Only stop if:
      // 1. User scrolls back to the very top opening hero screen (< 0.005)
      // 2. User jumped a large scroll distance (> 0.08) away from the current story section
      if (scrollProgress < 0.005 && lastActiveIdRef.current !== null) {
        lastActiveIdRef.current = null;
        lastActiveEntryRef.current = null;
        narrationPlaybackController.stop();
      } else if (
        lastActiveEntryRef.current &&
        Math.abs(scrollProgress - lastActiveEntryRef.current.triggerRange.start) > 0.08
      ) {
        lastActiveIdRef.current = null;
        lastActiveEntryRef.current = null;
        narrationPlaybackController.stop();
      }
    }

    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [scrollProgress, isInitiated]);

  return {
    status,
    controller: narrationPlaybackController,
  };
}
