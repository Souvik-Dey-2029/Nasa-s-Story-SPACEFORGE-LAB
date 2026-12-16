# 01 — Project Overview

## What SPACEFORGE LAB Is
SPACEFORGE LAB is an engineering learning companion for exploring spacecraft hardware, simulating rover power budgets, and solving mission-inspired engineering scenarios.

## Intended Users
- Engineering students and space technology learners.
- University robotics clubs and college engineering departments.
- Educators demonstrating energy-budget trade-offs.

## Core Workflows
1. **Hardware Discovery**: Browse 12 spacecraft/rovers, filter by category, and inspect specifications and 3D models.
2. **Engineering Lab**: Configure solar panel output, sunlight hours, drive time, and battery capacity in a 4-step guided workflow (`Select` → `Configure` → `Run` → `Results`).
3. **Mission Challenges**: Launch preconfigured rescue scenarios (`Dust Storm`, `Steep Crater`, `Cold-Soak`) into the Engineering Lab.
4. **My Experiments**: Save, duplicate, filter, and delete simulation results locally.

## Scope Boundaries
- Deterministic, educational models only (not flight-qualified).
- Local persistence via SQLite (`expo-sqlite`); no cloud sync.
