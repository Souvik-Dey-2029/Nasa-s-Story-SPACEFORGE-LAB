# SPACEFORGE 3D ASSEMBLY LAB VERIFICATION

## Architecture
- `src/modules/spaceforge/playground/assembly/ComponentLibrary.ts`
- `src/modules/spaceforge/playground/assembly/AssemblyProfiles.ts`
- `src/modules/spaceforge/playground/assembly/AssemblyTransforms.ts`
- `src/modules/spaceforge/playground/assembly/AssemblyValidator.ts`
- `src/modules/spaceforge/playground/assembly/AssemblySimulationBridge.ts`
- `src/modules/spaceforge/playground/assembly/AssemblyBuilder.tsx`

## Model-by-Model Verification

### 1. Opportunity Mars Rover (MER-B)
- **Source GLB**: Monolithic merged mesh (preserved as immutable reference in `ORIGINAL DESIGN` mode).
- **Experimental Assembly**: Calibrated parametric 3D assembly with warm-electronics-box chassis, segmented solar wings, Pancam mast, and treaded wheels + suspension struts.
- **4-Wheel ↔ 6-Wheel Test**:
  - `6-WHEEL ASSEMBLY`: 6 wheels + 6 suspension struts, `F_req`, `P_ground`, and `marginPct` calculated.
  - `4-WHEEL ASSEMBLY`: Middle axle pair and struts removed cleanly; mass decreases, ground pressure (`P_ground`) increases.
  - `6-WHEEL ASSEMBLY` restored: Middle axle pair and struts restored symmetrically.

### 2. InSight Mars Lander
- **Configurable**: Dual circular fan solar array deployment angle & diameter, SEIS seismometer dome, robotic arm, and comms antenna.
- **Consequence**: Toggling instruments or solar angle updates the 3D assembly, mass, and power budget.

### 3. Apollo Lunar Module
- **Configurable**: 4 vs 6 landing legs, footpad diameter, DPS propulsion nozzle, and propellant mass.
- **Consequence**: Updates 3D landing footprint, leg load (`kN`), and stability margin.

### 4. International Space Station (ISS)
- **Configurable**: 4 vs 8 solar array wings, truss segments, and pressurized habitation modules.
- **Consequence**: Physically extends/retracts truss, solar wings, and modules while recalculating mass and power.
