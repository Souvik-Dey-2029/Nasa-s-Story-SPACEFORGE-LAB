# 02 — Problem Statement and Solution

## 1. Problem Analysis (Evidence-Classified)

| Problem Area | Description | Classification |
|---|---|---|
| **Educational Problem** | Students learn aerospace/engineering formulas in theory without interactive, visual parameter experimentation. | *Inferred from product design & `README.md`* |
| **Engineering Learning Problem** | Beginners struggle with complex, non-intuitive mission tools; they need deterministic, immediate feedback on power, mass, and orbital trade-offs. | *Inferred from `packages/spaceforge-core/` design* |
| **Accessibility Problem** | Real spacecraft hardware is physically inaccessible to students, educators, and university robotics clubs. | *Established by domain context* |
| **User Experience Gap** | Educational platforms often separate historical storytelling from 3D hardware inspection and hands-on engineering simulation. | *Inferred from dual-destination architecture in `src/App.tsx`* |
| **Market Validation** | Quantitative demand from colleges, educators, and students for this specific tool has not yet been formally surveyed. | *External research required* |

## 2. Concise Presentation Problem Statement
> "Space hardware knowledge is fragmented, real spacecraft are inaccessible, and engineering theory is rarely paired with hands-on experimentation. Students need an integrated platform that connects inspiring space history with interactive 3D hardware and deterministic engineering simulations."

## 3. Proposed & Implemented Solution
SPACEFORGE LAB bridges storytelling and engineering:
1. **Inspire** via *The Tale of NASA's Forgotten Legacy* (narrated 3D historical context).
2. **Inspect** via the *Hardware Explorer* (interactive 3D `.glb` models with subsystem annotations).
3. **Experiment** via *Engineering Lab*, *Mission Rescue*, *Orbital Lab*, and *Design Studio* (powered by `packages/spaceforge-core/`).
4. **Persist** via *My Experiments* (`localStorage` on web; `expo-sqlite` on mobile).
