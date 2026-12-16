import { useState, useEffect } from 'react';
import { audioController } from './AudioController';
import { autoplayController, type AutoplayStatus, type AutoplaySpeedMode } from '../cinematic/AutoplayController';
import { narrationPlaybackController, type NarrationStatus } from '../../narrator/NarrationPlaybackController';
import { useAdaptiveQuality } from '../../lib/useAdaptiveQuality';
import type { QualityPreference } from '../../lib/AdaptivePerformanceManager';

interface HeaderProps {
  visible: boolean;
}

/**
 * Header renders persistent top-right controls:
 * - Audio Equalizer Toggle ([ AUDIO ]) with AI Narrator Voice integration
 * - Cinematic Autoplay Controller ([ ▶ PLAY EXPERIENCE ])
 */
export default function Header({ visible }: HeaderProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayStatus, setAutoplayStatus] = useState<AutoplayStatus>(() => autoplayController.getStatus());
  const [narrationStatus, setNarrationStatus] = useState<NarrationStatus>(() => narrationPlaybackController.getStatus());
  const { tier, preference, setPreference } = useAdaptiveQuality();

  const handleQualityCycle = () => {
    audioController.playClick();
    const cycle: QualityPreference[] = ['auto', 'low', 'medium', 'high'];
    const nextIdx = (cycle.indexOf(preference) + 1) % cycle.length;
    setPreference(cycle[nextIdx]);
  };

  useEffect(() => {
    setIsPlaying(audioController.isPlaying);
    const unsubAudio = audioController.subscribe((playing) => {
      setIsPlaying(playing);
    });
    const unsubAutoplay = autoplayController.subscribe((status) => {
      setAutoplayStatus(status);
    });
    const unsubNarration = narrationPlaybackController.subscribe((nStatus) => {
      setNarrationStatus(nStatus);
    });

    return () => {
      unsubAudio();
      unsubAutoplay();
      unsubNarration();
    };
  }, []);

  const handleAudioToggle = () => {
    audioController.playClick();
    const newState = audioController.toggleMusic();
    setIsPlaying(newState);
    if (!newState) {
      narrationPlaybackController.pause();
    } else {
      narrationPlaybackController.resume();
    }
  };

  const handleAutoplayToggle = () => {
    audioController.playClick();
    autoplayController.toggle();
  };

  const handleSpeedCycle = () => {
    audioController.playClick();
    const cycle: AutoplaySpeedMode[] = ['slow', 'medium', 'high', 'ultra'];
    const currentMode = autoplayStatus.speedMode || 'medium';
    const nextIdx = (cycle.indexOf(currentMode) + 1) % cycle.length;
    autoplayController.setSpeed(cycle[nextIdx]);
  };

  const getSpeedDisplay = (mode: AutoplaySpeedMode) => {
    switch (mode) {
      case 'slow':
        return { label: '0.75x', title: 'Pacing: Slow (0.75x) — Relaxed contemplation' };
      case 'medium':
        return { label: '1.0x', title: 'Pacing: Normal (1.0x) — Standard documentary tempo' };
      case 'high':
        return { label: '1.5x', title: 'Pacing: Fast (1.5x) — Brisk visual transitions' };
      case 'ultra':
        return { label: '2.0x', title: 'Pacing: Ultra (2.0x) — Swift orbital journey' };
      default:
        return { label: '1.0x', title: 'Pacing: Normal (1.0x)' };
    }
  };

  const getAutoplayDisplay = () => {
    switch (autoplayStatus.state) {
      case 'playing':
        if (autoplayStatus.isHoldingForNarration) {
          return {
            fullLabel: 'NARRATING...',
            mobileLabel: 'NARRATING',
            icon: (
              <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                <rect x="4" y="6" width="3" height="12" rx="1.5" />
                <rect x="10.5" y="3" width="3" height="18" rx="1.5" />
                <rect x="17" y="7" width="3" height="10" rx="1.5" />
              </svg>
            ),
            accentColor: '#38bdf8', // Active narration cyan
            isHolding: true,
          };
        }
        return {
          fullLabel: 'PAUSE',
          mobileLabel: 'PAUSE',
          icon: (
            <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
              <rect x="5" y="4" width="4" height="16" rx="1" />
              <rect x="15" y="4" width="4" height="16" rx="1" />
            </svg>
          ),
          accentColor: '#38bdf8', // Lunar cyan / active glow
          isHolding: false,
        };
      case 'paused':
        return {
          fullLabel: 'RESUME EXPERIENCE',
          mobileLabel: 'RESUME',
          icon: (
            <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
              <polygon points="6 4, 20 12, 6 20" />
            </svg>
          ),
          accentColor: '#f59e0b', // Amber resume
        };
      case 'completed':
        return {
          fullLabel: 'REPLAY EXPERIENCE',
          mobileLabel: 'REPLAY',
          icon: (
            <svg
              viewBox="0 0 24 24"
              width="13"
              height="13"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          ),
          accentColor: '#c89446', // Brass gold
        };
      case 'idle':
      default:
        return {
          fullLabel: 'PLAY EXPERIENCE',
          mobileLabel: 'PLAY',
          icon: (
            <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
              <polygon points="6 4, 20 12, 6 20" />
            </svg>
          ),
          accentColor: '#ffffff',
        };
    }
  };

  const isAudioActive = isPlaying || narrationStatus.state === 'playing';
  const display = getAutoplayDisplay();
  const speedDisplay = getSpeedDisplay(autoplayStatus.speedMode || 'medium');

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100px',
        zIndex: 500,
        pointerEvents: 'none',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.4s ease-out',
      }}
    >
      {/* Top Right Controls Group: [ AUDIO ]  |  [ PLAY EXPERIENCE ] */}
      <div
        id="header-controls"
        style={{
          position: 'absolute',
          top: '40px',
          right: '60px',
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          pointerEvents: 'auto',
          zIndex: 510,
        }}
      >
        {/* Audio Equalizer Toggle */}
        <button
          type="button"
          onClick={handleAudioToggle}
          aria-label={isAudioActive ? 'Mute audio & narration' : 'Play audio & narration'}
          style={{
            background: 'transparent',
            border: 'none',
            padding: 0,
            margin: 0,
            height: '28px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            color: '#ffffff',
            opacity: isAudioActive ? 1 : 0.45,
            transition: 'opacity 0.3s ease',
          }}
          className="responsive-audio"
        >
          <svg viewBox="0 0 26 26" style={{ width: '24px', height: '24px', display: 'block' }}>
            <g fill="currentColor">
              <rect
                x="4.6"
                y="7.8"
                width="1.3"
                height="10.4"
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: '50% 50%',
                  animation: isAudioActive ? 'pc-eq-dance 0.86s ease-in-out infinite -0.10s' : 'none',
                  transform: isAudioActive ? 'none' : 'scaleY(0.3)',
                }}
              />
              <rect
                x="9.8"
                y="7.8"
                width="1.3"
                height="10.4"
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: '50% 50%',
                  animation: isAudioActive ? 'pc-eq-dance 1.14s ease-in-out infinite -0.45s' : 'none',
                  transform: isAudioActive ? 'none' : 'scaleY(0.3)',
                }}
              />
              <rect
                x="14.9"
                y="7.8"
                width="1.3"
                height="10.4"
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: '50% 50%',
                  animation: isAudioActive ? 'pc-eq-dance 0.72s ease-in-out infinite -0.28s' : 'none',
                  transform: isAudioActive ? 'none' : 'scaleY(0.3)',
                }}
              />
              <rect
                x="20.1"
                y="7.8"
                width="1.3"
                height="10.4"
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: '50% 50%',
                  animation: isAudioActive ? 'pc-eq-dance 1.02s ease-in-out infinite -0.62s' : 'none',
                  transform: isAudioActive ? 'none' : 'scaleY(0.3)',
                }}
              />
            </g>
          </svg>
          <span
            style={{
              fontFamily: '"General Sans", sans-serif',
              fontWeight: 500,
              fontSize: '12px',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              lineHeight: 1,
              userSelect: 'none',
            }}
          >
            AUDIO
          </span>
        </button>

        {/* Minimal Divider Line */}
        <div
          style={{
            width: '1px',
            height: '14px',
            backgroundColor: 'rgba(255, 255, 255, 0.22)',
          }}
          className="header-controls-divider"
        />

        {/* Documentary Cinematic Autoplay Mode Button */}
        <button
          type="button"
          onClick={handleAutoplayToggle}
          aria-label={`${display.fullLabel} (${autoplayStatus.state})`}
          className={`autoplay-control-btn ${display.isHolding ? 'is-holding-narration' : ''}`}
          style={{
            background:
              display.isHolding
                ? 'rgba(56, 189, 248, 0.18)'
                : autoplayStatus.state === 'playing'
                ? 'rgba(56, 189, 248, 0.10)'
                : autoplayStatus.state === 'paused'
                ? 'rgba(245, 158, 11, 0.08)'
                : 'rgba(255, 255, 255, 0.05)',
            border: `1px solid ${
              display.isHolding
                ? 'rgba(56, 189, 248, 0.85)'
                : autoplayStatus.state === 'playing'
                ? 'rgba(56, 189, 248, 0.55)'
                : autoplayStatus.state === 'paused'
                ? 'rgba(245, 158, 11, 0.55)'
                : 'rgba(255, 255, 255, 0.22)'
            }`,
            borderRadius: '20px',
            padding: '6px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            color: '#ffffff',
            backdropFilter: 'blur(10px)',
            transition: 'all 0.25s ease-out',
            boxShadow:
              display.isHolding
                ? '0 0 20px rgba(56, 189, 248, 0.45), inset 0 0 8px rgba(56, 189, 248, 0.25)'
                : autoplayStatus.state === 'playing'
                ? '0 0 16px rgba(56, 189, 248, 0.25)'
                : autoplayStatus.state === 'paused'
                ? '0 0 14px rgba(245, 158, 11, 0.22)'
                : 'none',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', color: display.accentColor }}>
            {display.icon}
          </span>
          <span
            className="autoplay-desktop-label"
            style={{
              fontFamily: '"General Sans", sans-serif',
              fontWeight: 500,
              fontSize: '12px',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              lineHeight: 1,
              userSelect: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            {display.fullLabel}
          </span>
          <span
            className="autoplay-mobile-label"
            style={{
              display: 'none',
              fontFamily: '"General Sans", sans-serif',
              fontWeight: 500,
              fontSize: '11px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              lineHeight: 1,
              userSelect: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            {display.mobileLabel}
          </span>
        </button>

        {/* Cinematic Autoplay Speed Selector Pill */}
        <button
          type="button"
          onClick={handleSpeedCycle}
          aria-label={`Autoplay visual pacing: ${speedDisplay.label}`}
          className="speed-control-btn"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.22)',
            borderRadius: '20px',
            padding: '6px 11px',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            cursor: 'pointer',
            color: '#ffffff',
            backdropFilter: 'blur(10px)',
            transition: 'all 0.25s ease-out',
          }}
          title={speedDisplay.title}
        >
          <span
            style={{
              fontFamily: '"General Sans", sans-serif',
              fontWeight: 500,
              fontSize: '11px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              lineHeight: 1,
              userSelect: 'none',
              color: 'rgba(255, 255, 255, 0.9)',
            }}
          >
            {speedDisplay.label}
          </span>
        </button>

        {/* Minimal Divider Line */}
        <div
          style={{
            width: '1px',
            height: '14px',
            backgroundColor: 'rgba(255, 255, 255, 0.22)',
          }}
          className="header-controls-divider"
        />

        {/* Adaptive Quality / Performance Selector Pill */}
        <button
          type="button"
          onClick={handleQualityCycle}
          aria-label={`Graphics Quality Profile: ${preference === 'auto' ? `Auto (${tier})` : preference}`}
          className="quality-control-btn"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.22)',
            borderRadius: '20px',
            padding: '6px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            color: '#ffffff',
            backdropFilter: 'blur(10px)',
            transition: 'all 0.25s ease-out',
          }}
          title={`Click to cycle graphics profile. Currently: ${preference.toUpperCase()} (${tier.toUpperCase()} TIER)`}
        >
          {/* Status Dot */}
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: tier === 'high' ? '#38bdf8' : tier === 'medium' ? '#34d399' : '#f59e0b',
              boxShadow: `0 0 6px ${tier === 'high' ? '#38bdf8' : tier === 'medium' ? '#34d399' : '#f59e0b'}`,
            }}
          />
          <span
            style={{
              fontFamily: '"General Sans", sans-serif',
              fontWeight: 500,
              fontSize: '11px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              lineHeight: 1,
              userSelect: 'none',
              color: 'rgba(255, 255, 255, 0.85)',
            }}
          >
            {preference === 'auto' ? `AUTO` : preference.toUpperCase()}
          </span>
        </button>
      </div>

      <style>{`
        .autoplay-control-btn:hover,
        .speed-control-btn:hover {
          background: rgba(255, 255, 255, 0.12) !important;
          border-color: rgba(255, 255, 255, 0.45) !important;
        }
        .autoplay-control-btn.is-holding-narration {
          animation: pc-pulse-glow 2s ease-in-out infinite;
        }
        @keyframes pc-pulse-glow {
          0%, 100% {
            box-shadow: 0 0 16px rgba(56, 189, 248, 0.25), inset 0 0 6px rgba(56, 189, 248, 0.15);
            border-color: rgba(56, 189, 248, 0.55);
          }
          50% {
            box-shadow: 0 0 24px rgba(56, 189, 248, 0.55), inset 0 0 10px rgba(56, 189, 248, 0.35);
            border-color: rgba(56, 189, 248, 0.95);
          }
        }
        @media (max-width: 768px) {
          #header-controls {
            top: 20px !important;
            right: 20px !important;
            gap: 8px !important;
          }
          .responsive-audio span {
            display: none !important;
          }
          .autoplay-desktop-label {
            display: none !important;
          }
          .autoplay-mobile-label {
            display: inline-block !important;
          }
          .autoplay-control-btn {
            padding: 5px 10px !important;
          }
          .speed-control-btn {
            padding: 5px 8px !important;
          }
        }
      `}</style>
    </header>
  );
}
