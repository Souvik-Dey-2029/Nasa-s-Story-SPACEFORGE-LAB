# 04 — User Workflows

## 1. Storytelling to SPACEFORGE Journey
```mermaid
flowchart LR
    A["/ (NASA Storytelling)"] -->|Click EXPLORE THE STORY| B["Scroll/Autoplay Chapters"]
    A -->|Click EXPLORE THE DESKTOP| C["/spaceforge (Landing)"]
    C -->|Launch Desktop| D["/spaceforge/desktop (Overview)"]
```

## 2. Hardware Discovery & 3D Inspection
```mermaid
flowchart LR
    A["/spaceforge/explore"] --> B["Select Spacecraft from 10-item Gallery"]
    B --> C["Load .glb in Three.js Canvas"]
    C --> D["Inspect Wireframe / Spin / Reset View"]
    C --> E["Read Subsystem Annotations"]
```

## 3. Engineering Simulation & Save Workflow
```mermaid
flowchart LR
    A["/spaceforge/lab"] --> B["Adjust Solar, Battery, Drive, Science, Comms"]
    B --> C["simulateRoverPower() in spaceforge-core"]
    C --> D["View Viability, Net Wh, Min SOC%, Timeline"]
    D --> E["Save to localStorage -> /spaceforge/experiments"]
```

## 4. Mission Rescue Challenge Workflow
```mermaid
flowchart LR
    A["/spaceforge/rescue"] --> B["Pick 1 of 3 Scenarios"]
    B --> C["Adjust Constrained Decision Sliders"]
    C --> D["evaluateMissionRescue()"]
    D --> E["Pass / Fail Outcome + Debrief"]
```

## 5. Mobile Navigation (`mobile/app/`)
```mermaid
flowchart LR
    A["Onboarding / Home Tab"] --> B["Explore Tab -> hardware/[id]"]
    A --> C["Lab Tab (Rover Simulation)"]
    A --> D["Challenges Tab (Mission Rescue)"]
    A --> E["Work Tab (Saved Experiments)"]
```
