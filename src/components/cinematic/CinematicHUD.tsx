import {
  SPACECRAFT_STORIES,
  SPACECRAFT_RANGES,
  type SpacecraftStory
} from '../../data/spacecraftStoryData';
import { SpatialStoryCard, type StoryStageKind } from './SpatialStoryCard';

interface CinematicHUDProps {
  progress: number;
  activeHotspotId?: string | null;
  onSelectHotspot?: (id: string) => void;
  onResetView?: () => void;
}

interface ActiveStoryState {
  story: SpacecraftStory;
  stage: StoryStageKind;
  stageProgress: number;
  side: 'left' | 'right';
}

function getActiveStoryState(p: number): ActiveStoryState | null {
  // 1. Moon Machines (Superseded by dedicated cinematic story sequences)
  const moonKeys: string[] = [];
  for (let i = 0; i < moonKeys.length; i++) {
    const k = moonKeys[i];
    const range = SPACECRAFT_RANGES[k];
    if (p >= range.start && p < range.end) {
      let sKind: StoryStageKind = 'meet';
      let sProg = 0;

      if (p < range.stages.mission[0]) {
        sKind = 'meet';
        sProg = (p - range.stages.meet[0]) / (range.stages.meet[1] - range.stages.meet[0]);
      } else if (p < range.stages.discovery1[0]) {
        sKind = 'mission';
        sProg = (p - range.stages.mission[0]) / (range.stages.mission[1] - range.stages.mission[0]);
      } else if (p < range.stages.discovery2[0]) {
        sKind = 'discovery1';
        sProg = (p - range.stages.discovery1[0]) / (range.stages.discovery1[1] - range.stages.discovery1[0]);
      } else if (p < range.stages.location[0]) {
        sKind = 'discovery2';
        sProg = (p - range.stages.discovery2[0]) / (range.stages.discovery2[1] - range.stages.discovery2[0]);
      } else if (p < range.stages.exhibition[0]) {
        sKind = 'location';
        sProg = (p - range.stages.location[0]) / (range.stages.location[1] - range.stages.location[0]);
      } else if (p < range.stages.question[0]) {
        sKind = 'exhibition';
        sProg = (p - range.stages.exhibition[0]) / (range.stages.exhibition[1] - range.stages.exhibition[0]);
      } else if (p < range.stages.endMoment[0]) {
        sKind = 'question';
        sProg = (p - range.stages.question[0]) / (range.stages.question[1] - range.stages.question[0]);
      } else {
        sKind = 'endMoment';
        sProg = (p - range.stages.endMoment[0]) / (range.stages.endMoment[1] - range.stages.endMoment[0]);
      }

      const side: 'left' | 'right' = i % 2 === 0 ? 'left' : 'right';
      return {
        story: SPACECRAFT_STORIES[k],
        stage: sKind,
        stageProgress: Math.max(0, Math.min(1, sProg)),
        side,
      };
    }
  }

  // 2. Mars Machines (Reserved for Chapter 02)
  const marsKeys: string[] = [];
  for (let i = 0; i < marsKeys.length; i++) {
    const k = marsKeys[i];
    const range = SPACECRAFT_RANGES[k];
    if (p >= range.start && p < range.end) {
      let sKind: StoryStageKind = 'meet';
      let sProg = 0;

      if (p < range.stages.mission[0]) {
        sKind = 'meet';
        sProg = (p - range.stages.meet[0]) / (range.stages.meet[1] - range.stages.meet[0]);
      } else if (p < range.stages.discovery1[0]) {
        sKind = 'mission';
        sProg = (p - range.stages.mission[0]) / (range.stages.mission[1] - range.stages.mission[0]);
      } else if (p < range.stages.discovery2[0]) {
        sKind = 'discovery1';
        sProg = (p - range.stages.discovery1[0]) / (range.stages.discovery1[1] - range.stages.discovery1[0]);
      } else if (p < range.stages.location[0]) {
        sKind = 'discovery2';
        sProg = (p - range.stages.discovery2[0]) / (range.stages.discovery2[1] - range.stages.discovery2[0]);
      } else if (p < range.stages.exhibition[0]) {
        sKind = 'location';
        sProg = (p - range.stages.location[0]) / (range.stages.location[1] - range.stages.location[0]);
      } else if (p < range.stages.question[0]) {
        sKind = 'exhibition';
        sProg = (p - range.stages.exhibition[0]) / (range.stages.exhibition[1] - range.stages.exhibition[0]);
      } else if (p < range.stages.endMoment[0]) {
        sKind = 'question';
        sProg = (p - range.stages.question[0]) / (range.stages.question[1] - range.stages.question[0]);
      } else {
        sKind = 'endMoment';
        sProg = (p - range.stages.endMoment[0]) / (range.stages.endMoment[1] - range.stages.endMoment[0]);
      }

      const side: 'left' | 'right' = i % 2 === 0 ? 'left' : 'right';
      return {
        story: SPACECRAFT_STORIES[k],
        stage: sKind,
        stageProgress: Math.max(0, Math.min(1, sProg)),
        side,
      };
    }
  }

  return null;
}

export function CinematicHUD({
  progress,
  activeHotspotId = null,
  onSelectHotspot,
  onResetView,
}: CinematicHUDProps) {
  const p = progress;

  // Kepler and the Final Epilogue are handled by dedicated story sequence components
  if (p >= 1.70) {
    return null;
  }

  // 5. SPATIAL STORY CARD STATE
  const activeStoryState = getActiveStoryState(p);

  // 6. VOYAGER 1 EPILOGUE (Superseded by dedicated EpilogueStory sequence)
  const isVoyagerEpilogue = false;
  const voyagerStory = SPACECRAFT_STORIES['voyager-1'];

  // 7. FINAL CONCLUSION (Superseded by dedicated EpilogueStory sequence)
  const isConclusion = false;

  return (
    <div className="cinematic-hud-layer" role="region" aria-label="Cinematic Story Telemetry">
      {/* THE 6-STAGE SPATIAL STORY CARD FOR MOON & MARS MACHINES */}
      {activeStoryState && (
        <SpatialStoryCard
          story={activeStoryState.story}
          stage={activeStoryState.stage}
          stageProgress={activeStoryState.stageProgress}
          side={activeStoryState.side}
          activeHotspotId={activeHotspotId}
          onSelectHotspot={onSelectHotspot}
          onResetView={onResetView}
        />
      )}


      {/* VOYAGER 1 EPILOGUE HUD */}
      {isVoyagerEpilogue && (
        <div className="spatial-story-card-wrapper story-card-left theme-interstellar">
          <div className="spatial-story-card-inner">
            <div className="story-badge-row">
              <span className="story-stage-pill">EPILOGUE // INTERSTELLAR</span>
              <span className="story-status-pill">{voyagerStory.statusLabel}</span>
            </div>
            <h1 className="story-machine-title">{voyagerStory.name}</h1>
            <p className="story-machine-designation">
              LOCATION: 24.5+ Billion Kilometers from Earth
            </p>
            <blockquote className="story-character-quote">
              “{voyagerStory.character}”
            </blockquote>
            <p className="story-intro-body">{voyagerStory.mission}</p>
            <div className="story-stats-grid">
              {voyagerStory.endingStats.map((stat, i) => (
                <div key={i} className="story-stat-cell">
                  <span className="stat-label">{stat.label}</span>
                  <span className="stat-val">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CONCLUSION & FINAL MESSAGE */}
      {isConclusion && (
        <section className="hud-screen hud-screen-conclusion">
          <p className="hud-eyebrow gold-gradient">THE UNFINISHED ODYSSEY</p>
          <blockquote className="hud-quote">
            “They stopped moving.
            <br />
            <span className="gold-gradient">Their stories didn’t.”</span>
          </blockquote>
          <p className="hud-conclusion-text">
            From the undisturbed footprints of Tranquility Base to the silent dunes of Elysium Planitia,
            humanity’s robotic explorers remain as monuments to human curiosity, enduring long after the signals fade.
          </p>
          <div className="hud-credits-block">
            <span>A Tale of NASA's Forgotten Legacy · Digital Space Documentary</span>
            <div className="hud-sources-note">
              3D Telemetry & Archival Data Source: NASA Jet Propulsion Laboratory (JPL),
              NSSDC, and Apollo Lunar Surface Journals.
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
