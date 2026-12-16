import React from 'react';
import {
  TIMELINE_STAGES,
  TWINS_INTRO_NARRATIONS,
  SPIRIT_INTRO_NARRATIONS,
  SPIRIT_STORY_NARRATIONS,
  OPPORTUNITY_INTRO_NARRATIONS,
  OPPORTUNITY_STORY_NARRATIONS,
  TWINS_COMPARISON_DATA,
  TWINS_CLOSING_NARRATIONS,
} from '../../data/cinematicData';

interface SpiritOpportunityStoryProps {
  progress: number;
}

/**
 * SpiritOpportunityStory manages the storytelling UI layers for NASA's Twin Mars Exploration Rovers:
 * 1. Phase 1: 4-stage introductory narration introducing the twins on the Mars globe.
 * 2. Phase 2: 4-stage introductory narration approaching Gusev Crater for Spirit.
 * 3. Phase 3: 7-stage historical storytelling narration during Spirit's camera orbit.
 * 4. Phase 4: 4-stage introductory narration approaching Meridiani Planum for Opportunity.
 * 5. Phase 5: 10-stage historical storytelling narration during Opportunity's camera orbit.
 * 6. Phase 6: Side-by-side comparison & closing narration.
 */
export default function SpiritOpportunityStory({ progress }: SpiritOpportunityStoryProps) {
  const p = progress;

  // Active during Phase 1 through Phase 6 (1.320 -> 1.680)
  if (p < TIMELINE_STAGES.TWINS_INTRO_START || p > TIMELINE_STAGES.TWINS_COMPARISON_END) {
    return null;
  }

  // Phase 1: Twins Intro on Mars Globe
  const isTwinsIntroActive = p >= TIMELINE_STAGES.TWINS_INTRO_START && p <= TIMELINE_STAGES.TWINS_INTRO_END;
  const activeTwinsIntro = isTwinsIntroActive
    ? TWINS_INTRO_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;
  let twinsIntroAlpha = 0;
  if (activeTwinsIntro) {
    if (p < activeTwinsIntro.peakStart) {
      twinsIntroAlpha = (p - activeTwinsIntro.start) / (activeTwinsIntro.peakStart - activeTwinsIntro.start);
    } else if (p <= activeTwinsIntro.peakEnd) {
      twinsIntroAlpha = 1;
    } else {
      twinsIntroAlpha = 1 - (p - activeTwinsIntro.peakEnd) / (activeTwinsIntro.end - activeTwinsIntro.peakEnd);
    }
  }

  // Phase 2: Spirit Gusev Approach Intro
  const isSpiritIntroActive = p >= TIMELINE_STAGES.SPIRIT_APPROACH_START && p <= TIMELINE_STAGES.SPIRIT_APPROACH_END;
  const activeSpiritIntro = isSpiritIntroActive
    ? SPIRIT_INTRO_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;
  let spiritIntroAlpha = 0;
  if (activeSpiritIntro) {
    if (p < activeSpiritIntro.peakStart) {
      spiritIntroAlpha = (p - activeSpiritIntro.start) / (activeSpiritIntro.peakStart - activeSpiritIntro.start);
    } else if (p <= activeSpiritIntro.peakEnd) {
      spiritIntroAlpha = 1;
    } else {
      spiritIntroAlpha = 1 - (p - activeSpiritIntro.peakEnd) / (activeSpiritIntro.end - activeSpiritIntro.peakEnd);
    }
  }

  // Phase 3: Spirit Camera Orbit Story
  const isSpiritOrbitActive = p >= TIMELINE_STAGES.SPIRIT_ORBIT_START && p <= TIMELINE_STAGES.SPIRIT_ORBIT_END;
  const activeSpiritStory = isSpiritOrbitActive
    ? SPIRIT_STORY_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;
  let spiritStoryAlpha = 0;
  if (activeSpiritStory) {
    if (p < activeSpiritStory.peakStart) {
      spiritStoryAlpha = (p - activeSpiritStory.start) / (activeSpiritStory.peakStart - activeSpiritStory.start);
    } else if (p <= activeSpiritStory.peakEnd) {
      spiritStoryAlpha = 1;
    } else {
      spiritStoryAlpha = 1 - (p - activeSpiritStory.peakEnd) / (activeSpiritStory.end - activeSpiritStory.peakEnd);
    }
  }

  // Spirit ground opacity
  let spiritGroundOpacity = 1;
  if (p < TIMELINE_STAGES.SPIRIT_DEPLOY_START + 0.008) {
    spiritGroundOpacity = (p - TIMELINE_STAGES.SPIRIT_DEPLOY_START) / 0.008;
  } else if (p > TIMELINE_STAGES.SPIRIT_EXIT_BLACK_START) {
    spiritGroundOpacity = Math.max(
      0,
      1 - (p - TIMELINE_STAGES.SPIRIT_EXIT_BLACK_START) /
        (TIMELINE_STAGES.SPIRIT_EXIT_BLACK_SOLID - TIMELINE_STAGES.SPIRIT_EXIT_BLACK_START)
    );
  }

  // Phase 4: Opportunity Meridiani Approach Intro
  const isOppIntroActive = p >= TIMELINE_STAGES.OPPORTUNITY_APPROACH_START && p <= TIMELINE_STAGES.OPPORTUNITY_APPROACH_END;
  const activeOppIntro = isOppIntroActive
    ? OPPORTUNITY_INTRO_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;
  let oppIntroAlpha = 0;
  if (activeOppIntro) {
    if (p < activeOppIntro.peakStart) {
      oppIntroAlpha = (p - activeOppIntro.start) / (activeOppIntro.peakStart - activeOppIntro.start);
    } else if (p <= activeOppIntro.peakEnd) {
      oppIntroAlpha = 1;
    } else {
      oppIntroAlpha = 1 - (p - activeOppIntro.peakEnd) / (activeOppIntro.end - activeOppIntro.peakEnd);
    }
  }

  // Phase 5: Opportunity Camera Orbit Story
  const isOppOrbitActive = p >= TIMELINE_STAGES.OPPORTUNITY_ORBIT_START && p <= TIMELINE_STAGES.OPPORTUNITY_ORBIT_END;
  const activeOppStory = isOppOrbitActive
    ? OPPORTUNITY_STORY_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;
  let oppStoryAlpha = 0;
  if (activeOppStory) {
    if (p < activeOppStory.peakStart) {
      oppStoryAlpha = (p - activeOppStory.start) / (activeOppStory.peakStart - activeOppStory.start);
    } else if (p <= activeOppStory.peakEnd) {
      oppStoryAlpha = 1;
    } else {
      oppStoryAlpha = 1 - (p - activeOppStory.peakEnd) / (activeOppStory.end - activeOppStory.peakEnd);
    }
  }

  // Opportunity ground opacity
  let oppGroundOpacity = 1;
  if (p < TIMELINE_STAGES.OPPORTUNITY_DEPLOY_START + 0.008) {
    oppGroundOpacity = (p - TIMELINE_STAGES.OPPORTUNITY_DEPLOY_START) / 0.008;
  } else if (p > TIMELINE_STAGES.OPPORTUNITY_ORBIT_END) {
    oppGroundOpacity = 1;
  }

  // Phase 6: Comparison Segment (Stats & Closing Narration)
  const isComparisonActive = p >= TIMELINE_STAGES.TWINS_COMPARISON_START && p <= TIMELINE_STAGES.TWINS_COMPARISON_END;
  let comparisonStatsAlpha = 0;
  if (p >= TIMELINE_STAGES.TWINS_COMPARISON_STATS_START && p <= TIMELINE_STAGES.TWINS_COMPARISON_STATS_END) {
    if (p < TIMELINE_STAGES.TWINS_COMPARISON_STATS_PEAK_START) {
      comparisonStatsAlpha = (p - TIMELINE_STAGES.TWINS_COMPARISON_STATS_START) /
        (TIMELINE_STAGES.TWINS_COMPARISON_STATS_PEAK_START - TIMELINE_STAGES.TWINS_COMPARISON_STATS_START);
    } else if (p <= TIMELINE_STAGES.TWINS_COMPARISON_STATS_PEAK_END) {
      comparisonStatsAlpha = 1;
    } else {
      comparisonStatsAlpha = 1 - (p - TIMELINE_STAGES.TWINS_COMPARISON_STATS_PEAK_END) /
        (TIMELINE_STAGES.TWINS_COMPARISON_STATS_END - TIMELINE_STAGES.TWINS_COMPARISON_STATS_PEAK_END);
    }
  }

  // Phase 6: Closing Sequential Narrations (1.658 -> 1.680)
  const isTwinsClosingActive =
    p >= TIMELINE_STAGES.TWINS_COMPARISON_CLOSING_START && p <= TIMELINE_STAGES.TWINS_COMPARISON_CLOSING_END;
  const activeTwinsClosing = isTwinsClosingActive
    ? TWINS_CLOSING_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;
  let twinsClosingAlpha = 0;
  if (activeTwinsClosing) {
    if (p < activeTwinsClosing.peakStart) {
      twinsClosingAlpha = (p - activeTwinsClosing.start) / (activeTwinsClosing.peakStart - activeTwinsClosing.start);
    } else if (p <= activeTwinsClosing.peakEnd) {
      twinsClosingAlpha = 1;
    } else {
      twinsClosingAlpha = 1 - (p - activeTwinsClosing.peakEnd) / (activeTwinsClosing.end - activeTwinsClosing.peakEnd);
    }
  }

  const getCornerStyle = (corner: 'lower-right' | 'upper-left' | 'lower-left' | 'upper-right') => {
    switch (corner) {
      case 'lower-right':
        return {
          bottom: 'clamp(55px, 8.5vh, 100px)',
          right: 'clamp(36px, 6vw, 110px)',
          textAlign: 'right' as const,
          maxWidth: 'clamp(320px, 34vw, 560px)',
        };
      case 'upper-left':
        return {
          top: 'clamp(96px, 13.5vh, 130px)',
          left: 'clamp(36px, 6vw, 110px)',
          textAlign: 'left' as const,
          maxWidth: 'clamp(320px, 34vw, 560px)',
        };
      case 'lower-left':
        return {
          bottom: 'clamp(55px, 8.5vh, 100px)',
          left: 'clamp(36px, 6vw, 110px)',
          textAlign: 'left' as const,
          maxWidth: 'clamp(320px, 34vw, 560px)',
        };
      case 'upper-right':
      default:
        return {
          top: 'clamp(96px, 13.5vh, 130px)',
          right: 'clamp(36px, 6vw, 110px)',
          textAlign: 'right' as const,
          maxWidth: 'clamp(320px, 34vw, 560px)',
        };
    }
  };

  const narrationTextStyle: React.CSSProperties = {
    fontFamily: "'Oswald', sans-serif",
    fontSize: 'clamp(1.24rem, 1.95vw, 2.15rem)',
    fontWeight: 400,
    lineHeight: 1.45,
    letterSpacing: '0.03em',
    color: '#f4ebdd', // Warm ivory
    margin: 0,
    textShadow: '0 2px 24px rgba(0, 0, 0, 0.95), 0 0 40px rgba(0, 0, 0, 0.85)',
    userSelect: 'none',
    whiteSpace: 'pre-line',
  };

  return (
    <div
      className="mer-twins-story-container"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 26,
        overflow: 'hidden',
      }}
    >
      {/* PHASE 1: TWIN EXPLORERS INTRO ON MARS GLOBE */}
      {activeTwinsIntro && twinsIntroAlpha > 0.01 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeTwinsIntro.corner),
            opacity: twinsIntroAlpha,
            transform: `translateY(${(1 - twinsIntroAlpha) * 8}px)`,
            transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeTwinsIntro.text}</p>
        </div>
      )}

      {/* PHASE 2: SPIRIT GUSEV CRATER APPROACH INTRO */}
      {activeSpiritIntro && spiritIntroAlpha > 0.01 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeSpiritIntro.corner),
            opacity: spiritIntroAlpha,
            transform: `translateY(${(1 - spiritIntroAlpha) * 8}px)`,
            transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeSpiritIntro.text}</p>
        </div>
      )}

      {/* PHASE 3: SPIRIT CAMERA ORBIT STORY */}
      {activeSpiritStory && spiritStoryAlpha > 0.01 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeSpiritStory.corner),
            opacity: spiritStoryAlpha * spiritGroundOpacity,
            transform: `translateY(${(1 - spiritStoryAlpha) * 8}px)`,
            transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeSpiritStory.text}</p>
        </div>
      )}

      {/* PHASE 4: OPPORTUNITY MERIDIANI PLANUM APPROACH INTRO */}
      {activeOppIntro && oppIntroAlpha > 0.01 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeOppIntro.corner),
            opacity: oppIntroAlpha,
            transform: `translateY(${(1 - oppIntroAlpha) * 8}px)`,
            transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeOppIntro.text}</p>
        </div>
      )}

      {/* PHASE 5: OPPORTUNITY CAMERA ORBIT STORY */}
      {activeOppStory && oppStoryAlpha > 0.01 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeOppStory.corner),
            opacity: oppStoryAlpha * oppGroundOpacity,
            transform: `translateY(${(1 - oppStoryAlpha) * 8}px)`,
            transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeOppStory.text}</p>
        </div>
      )}

      {/* PHASE 6: COMPARISON OF THE TWO EXPLORERS (1.638 -> 1.657) */}
      {isComparisonActive && comparisonStatsAlpha > 0.01 && (
        <div
          className="mer-twins-comparison-overlay"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            padding: 'clamp(126px, 16vh, 150px) clamp(36px, 5.5vw, 90px) 0',
            opacity: comparisonStatsAlpha,
            transform: `translateY(${(1 - comparisonStatsAlpha) * 8}px)`,
            transition: 'opacity 0.2s ease-out, transform 0.2s ease-out',
            pointerEvents: 'none',
          }}
        >
          {/* Left: Spirit Profile */}
          <div
            className="mer-comparison-col mer-comparison-col-left"
            style={{
              maxWidth: 'clamp(280px, 28vw, 420px)',
              textAlign: 'left',
            }}
          >
            <h2
              style={{
                fontFamily: '"General Sans", sans-serif',
                fontSize: 'clamp(2.0rem, 3.2vw, 3.4rem)',
                fontWeight: 700,
                color: '#ffffff',
                textTransform: 'uppercase',
                letterSpacing: '-0.02em',
                lineHeight: 1.05,
                margin: '0 0 6px 0',
                textShadow: '0 2px 24px rgba(0, 0, 0, 0.95), 0 0 40px rgba(0, 0, 0, 0.85)',
              }}
            >
              {TWINS_COMPARISON_DATA.spirit.name}
            </h2>
            <div
              style={{
                fontFamily: "'Oswald', sans-serif",
                fontSize: 'clamp(0.95rem, 1.25vw, 1.3rem)',
                fontWeight: 500,
                color: '#cbd5e1',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '16px',
                textShadow: '0 2px 16px rgba(0, 0, 0, 0.9)',
              }}
            >
              {TWINS_COMPARISON_DATA.spirit.location}
            </div>
            <div
              style={{
                fontFamily: "'Oswald', sans-serif",
                fontSize: 'clamp(1.05rem, 1.45vw, 1.45rem)',
                lineHeight: 1.55,
                letterSpacing: '0.02em',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                textShadow: '0 2px 20px rgba(0, 0, 0, 0.95)',
              }}
            >
              <div>
                <span style={{ color: '#94a3b8', fontWeight: 400 }}>Landed: </span>
                <span style={{ color: '#f4ebdd', fontWeight: 500 }}>{TWINS_COMPARISON_DATA.spirit.landingDate}</span>
              </div>
              <div>
                <span style={{ color: '#94a3b8', fontWeight: 400 }}>Distance: </span>
                <span style={{ color: '#f4ebdd', fontWeight: 500 }}>{TWINS_COMPARISON_DATA.spirit.distance}</span>
              </div>
              <div>
                <span style={{ color: '#94a3b8', fontWeight: 400 }}>{TWINS_COMPARISON_DATA.spirit.conclusion}</span>
              </div>
            </div>
          </div>

          {/* Right: Opportunity Profile */}
          <div
            className="mer-comparison-col mer-comparison-col-right"
            style={{
              maxWidth: 'clamp(280px, 28vw, 420px)',
              textAlign: 'right',
            }}
          >
            <h2
              style={{
                fontFamily: '"General Sans", sans-serif',
                fontSize: 'clamp(2.0rem, 3.2vw, 3.4rem)',
                fontWeight: 700,
                color: '#ffffff',
                textTransform: 'uppercase',
                letterSpacing: '-0.02em',
                lineHeight: 1.05,
                margin: '0 0 6px 0',
                textShadow: '0 2px 24px rgba(0, 0, 0, 0.95), 0 0 40px rgba(0, 0, 0, 0.85)',
              }}
            >
              {TWINS_COMPARISON_DATA.opportunity.name}
            </h2>
            <div
              style={{
                fontFamily: "'Oswald', sans-serif",
                fontSize: 'clamp(0.95rem, 1.25vw, 1.3rem)',
                fontWeight: 500,
                color: '#cbd5e1',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '16px',
                textShadow: '0 2px 16px rgba(0, 0, 0, 0.9)',
              }}
            >
              {TWINS_COMPARISON_DATA.opportunity.location}
            </div>
            <div
              style={{
                fontFamily: "'Oswald', sans-serif",
                fontSize: 'clamp(1.05rem, 1.45vw, 1.45rem)',
                lineHeight: 1.55,
                letterSpacing: '0.02em',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                alignItems: 'flex-end',
                textShadow: '0 2px 20px rgba(0, 0, 0, 0.95)',
              }}
            >
              <div>
                <span style={{ color: '#94a3b8', fontWeight: 400 }}>Landed: </span>
                <span style={{ color: '#f4ebdd', fontWeight: 500 }}>{TWINS_COMPARISON_DATA.opportunity.landingDate}</span>
              </div>
              <div>
                <span style={{ color: '#94a3b8', fontWeight: 400 }}>Distance: </span>
                <span style={{ color: '#f4ebdd', fontWeight: 500 }}>{TWINS_COMPARISON_DATA.opportunity.distance}</span>
              </div>
              <div>
                <span style={{ color: '#94a3b8', fontWeight: 400 }}>{TWINS_COMPARISON_DATA.opportunity.conclusion}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PHASE 6: CLOSING SEQUENTIAL 1-AT-A-TIME ALTERNATING NARRATIONS (1.658 -> 1.680) */}
      {activeTwinsClosing && twinsClosingAlpha > 0.01 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeTwinsClosing.corner),
            opacity: twinsClosingAlpha,
            transform: `translateY(${(1 - twinsClosingAlpha) * 8}px)`,
            transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeTwinsClosing.text}</p>
        </div>
      )}
    </div>
  );
}
