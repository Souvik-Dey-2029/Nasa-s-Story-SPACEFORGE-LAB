import React from 'react';
import type { SpacecraftStory, DiscoveryItem } from '../../data/spacecraftStoryData';

export type StoryStageKind =
  | 'meet'
  | 'mission'
  | 'discovery1'
  | 'discovery2'
  | 'location'
  | 'exhibition'
  | 'question'
  | 'endMoment';

interface SpatialStoryCardProps {
  story: SpacecraftStory;
  stage: StoryStageKind;
  stageProgress: number; // 0 to 1 within this stage
  side: 'left' | 'right';
  activeHotspotId?: string | null;
  onSelectHotspot?: (id: string) => void;
  onResetView?: () => void;
}

export const SpatialStoryCard: React.FC<SpatialStoryCardProps> = ({
  story,
  stage,
  stageProgress,
  side,
  activeHotspotId,
  onSelectHotspot,
  onResetView,
}) => {
  const isMars = story.planet === 'mars';
  const isInterstellar = story.planet === 'interstellar';

  // Smooth enter-peak-exit opacity & translateY
  // Card enters from t=0..0.15, peaks 0.15..0.85, exits 0.85..1.0
  let opacity = 1;
  let translateY = 0;
  if (stageProgress < 0.15) {
    const t = stageProgress / 0.15;
    opacity = t;
    translateY = (1 - t) * 24;
  } else if (stageProgress > 0.85) {
    const t = (stageProgress - 0.85) / 0.15;
    opacity = 1 - t;
    translateY = -t * 24;
  }

  const themeClass = isMars ? 'theme-mars' : isInterstellar ? 'theme-interstellar' : 'theme-moon';
  const sideClass = side === 'left' ? 'story-card-left' : 'story-card-right';

  // Render content based on stage
  const renderStageContent = () => {
    switch (stage) {
      case 'meet': {
        return (
          <div className="story-content-meet">
            <div className="story-badge-row">
              <span className="story-stage-tag">STAGE 01 // MEET THE MACHINE</span>
              <span className="story-status-tag">{story.statusLabel}</span>
            </div>
            <h1 className="story-machine-title">{story.name}</h1>
            <p className="story-machine-designation">
              {story.designation} · {story.landingSite}
            </p>
            <blockquote className="story-character-quote">
              “{story.character}”
            </blockquote>
            <p className="story-intro-body">{story.headline}</p>
            <div className="story-meta-grid">
              <div className="story-meta-item">
                <span className="meta-label">LAUNCH / ARRIVAL</span>
                <span className="meta-value">{story.launchDate}</span>
              </div>
              <div className="story-meta-item">
                <span className="meta-label">DESTINATION</span>
                <span className="meta-value">{story.landingSite}</span>
              </div>
            </div>
            <div className="story-scroll-prompt">
              <span>SCROLL TO ENTER MISSION ARCHIVE</span>
              <span className="prompt-arrow">↓</span>
            </div>
          </div>
        );
      }

      case 'mission': {
        return (
          <div className="story-content-mission">
            <div className="story-badge-row">
              <span className="story-stage-tag">STAGE 02 // THE MISSION</span>
              <span className="story-sub-tag">PRIMARY OBJECTIVES</span>
            </div>
            <h2 className="story-section-heading">Why NASA Sent This Machine</h2>
            <div className="story-mission-problem">
              <span className="problem-label">THE SCIENTIFIC CHALLENGE</span>
              <p className="problem-text">{story.missionProblem}</p>
            </div>
            <p className="story-mission-body">{story.mission}</p>
            <div className="story-objectives-list">
              <span className="objectives-header">CORE MANDATES:</span>
              <ul>
                {story.missionObjectives.map((obj, i) => (
                  <li key={i}>
                    <span className="obj-index">0{i + 1}</span>
                    <span className="obj-text">{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      }

      case 'discovery1':
      case 'discovery2': {
        const discIdx = stage === 'discovery1' ? 0 : 1;
        const disc: DiscoveryItem | undefined = story.discoveries[discIdx];
        if (!disc) return null;

        return (
          <div className="story-content-discovery">
            <div className="story-badge-row">
              <span className="story-stage-tag">STAGE 03 // DISCOVERY {discIdx + 1} OF 2</span>
              <span className="story-sub-tag">NASA ARCHIVAL RECORD</span>
            </div>
            <h2 className="story-discovery-title">{disc.title}</h2>
            {disc.image && (
              <div className="story-discovery-media">
                <img
                  src={disc.image.src}
                  alt={disc.image.alt}
                  loading="lazy"
                  className="discovery-photo"
                  onError={(e) => {
                    // Graceful fallback if external NASA CDN has CORS/offline issue
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <span className="discovery-photo-credit">ARCHIVE: {disc.image.credit}</span>
              </div>
            )}
            <p className="story-discovery-text">{disc.text}</p>
          </div>
        );
      }

      case 'location': {
        return (
          <div className="story-content-location">
            <div className="story-badge-row">
              <span className="story-stage-tag">STAGE 04 // WHERE IT RESTS TODAY</span>
              <span className="story-status-tag">{story.status}</span>
            </div>
            <h2 className="story-section-heading">{story.locationStory.siteName}</h2>
            {story.coordinates && (
              <div className="story-coords-badge">
                <span className="coords-icon">⌖</span>
                <span className="coords-text">{story.coordinates.formatted}</span>
              </div>
            )}
            <p className="story-location-narrative">{story.locationStory.narrative}</p>
            <div className="story-environment-badge">
              <span className="env-label">TERRAIN CONTEXT</span>
              <span className="env-value">
                {story.planet === 'moon'
                  ? 'Vacuum · Basaltic Lunar Regolith · Mare Basin'
                  : story.planet === 'mars'
                  ? 'Thin CO2 Atmosphere · Basalt & Iron Oxide Sand'
                  : 'Interstellar Void · Heliopause Boundary'}
              </span>
            </div>
            <div className="story-scroll-prompt">
              <span>CONTINUE TO INTERACTIVE 3D EXHIBITION</span>
              <span className="prompt-arrow">↓</span>
            </div>
          </div>
        );
      }

      case 'exhibition': {
        const activeHotspot = story.hotspots.find((h) => h.id === activeHotspotId) || story.hotspots[0];

        return (
          <div className="story-content-exhibition">
            <div className="story-badge-row">
              <span className="story-stage-tag">STAGE 05 // 3D HARDWARE EXHIBITION</span>
              <span className="story-interactive-tag">INTERACTIVE INSPECTION</span>
            </div>
            <h2 className="story-section-heading">{story.shortName} Hardware</h2>
            <p className="story-exhibition-hint">
              Drag to orbit model · Pinch/scroll to zoom · Select components below:
            </p>

            {/* Component Selector Tabs */}
            <div className="story-hotspot-tabs" role="tablist">
              {story.hotspots.map((h) => {
                const isActive = h.id === activeHotspot.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`story-tab-btn ${isActive ? 'tab-active' : ''}`}
                    onClick={() => onSelectHotspot?.(h.id)}
                  >
                    <span className="tab-idx">{h.indexStr}</span>
                    <span className="tab-name">{h.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Component Details Callout */}
            <div className="story-component-card">
              <div className="component-card-header">
                <span className="comp-index">{activeHotspot.indexStr}</span>
                <h3 className="comp-title">{activeHotspot.label}</h3>
              </div>
              <p className="comp-body">{activeHotspot.text}</p>
              <div className="component-card-footer">
                <button
                  type="button"
                  className="reset-view-btn"
                  onClick={() => onResetView?.()}
                >
                  ↺ Reset Framing
                </button>
              </div>
            </div>
          </div>
        );
      }

      case 'question': {
        return (
          <div className="story-content-question">
            <div className="story-badge-row">
              <span className="story-stage-tag">STAGE 06 // THE UNFINISHED QUESTION</span>
              <span className="story-sub-tag">HISTORICAL SIGNIFICANCE</span>
            </div>
            <h2 className="story-question-heading">“{story.unfinishedQuestion.question}”</h2>
            <div className="story-question-facts">
              <div className="fact-box confirmed-box">
                <span className="fact-label">WHAT IT PROVED:</span>
                <p className="fact-text">{story.unfinishedQuestion.confirmed}</p>
              </div>
              <div className="fact-box unknown-box">
                <span className="fact-label">WHAT REMAINS UNKNOWN:</span>
                <p className="fact-text">{story.unfinishedQuestion.unknown}</p>
              </div>
            </div>
            <p className="story-legacy-note">{story.unfinishedQuestion.legacyNote}</p>

            {/* Stats Bar */}
            <div className="story-stats-grid">
              {story.endingStats.map((stat, i) => (
                <div key={i} className="story-stat-cell">
                  <span className="stat-label">{stat.label}</span>
                  <span className="stat-val">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'endMoment': {
        return (
          <div className="story-content-end-moment">
            <div className="end-moment-container">
              <h1 className="end-moment-editorial"># END</h1>
              <div className="end-moment-divider" />
              <p className="end-moment-mission">
                {story.name.toUpperCase()} · LOG ARCHIVED
              </p>
              <p className="end-moment-cue">
                Scroll to enter the next spacecraft chapter along the road.
              </p>
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div
      className={`spatial-story-card-wrapper ${sideClass} ${themeClass}`}
      style={{
        opacity,
        transform: `translateY(${translateY}px)`,
        pointerEvents: opacity > 0.3 ? 'auto' : 'none',
      }}
    >
      <div className="spatial-story-card-inner">
        {renderStageContent()}
      </div>
    </div>
  );
};
