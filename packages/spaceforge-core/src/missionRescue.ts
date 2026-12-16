import { DEFAULT_ROVER_CONFIG, simulateRoverPower } from './roverPower.ts';
import type {
  RescueDecision,
  RescueFailureInjection,
  RescueOutcome,
  RescueScenario,
  RoverConfig,
} from './types.ts';

export const RESCUE_SCENARIOS: RescueScenario[] = [
  {
    id: 'mars-dust-storm',
    title: 'Mission Rescue — Rover Power Crisis: Dust Storm',
    subtitle: 'Jezero Perimeter Dust Attenuation',
    briefing:
      'A regional dust storm has reduced atmospheric optical clarity over the rover landing zone. Solar array output has dropped sharply while science and mobility schedules remain at nominal levels.',
    missionObjective:
      'Maintain battery SOC above 20% for 10 sols while preserving at least 2.0 hrs/day of science operations and 1.0 hr/day of drive capability.',
    constraints: [
      'Minimum battery reserve: 20% SOC',
      'Minimum science duty cycle: 2.0 hrs/day',
      'Minimum mobility duty cycle: 1.0 hr/day',
      'Comms telemetry window: at least 0.5 hrs/day',
    ],
    symptoms: [
      'Solar generation dropped by 45% due to airborne dust.',
      'Net daily energy balance is negative under nominal schedule.',
      'Battery SOC projected to breach 20% reserve within 4 sols.',
    ],
    baseConfig: {
      ...DEFAULT_ROVER_CONFIG,
      name: 'Rescue-01 (Dust Storm)',
      missionDurationDays: 10,
      initialBatteryPct: 68,
      minReservePct: 20,
    },
    defaultFailure: {
      solarReductionPct: 45,
      drivePowerMultiplier: 1.0,
      batteryCapacityMultiplier: 1.0,
      extraScienceHours: 0,
    },
    recommendedDecision: {
      driveHoursPerDay: 1.0,
      scienceHoursPerDay: 2.0,
      commsHoursPerDay: 0.5,
      panelUpgradeW: 0,
      batteryUpgradeWh: 0,
    },
    minScienceHoursRequired: 2.0,
    minDriveHoursRequired: 1.0,
    targetDays: 10,
  },
  {
    id: 'crater-incline-drain',
    title: 'Mission Rescue — Steep Crater Mobility Drain',
    subtitle: 'High-Torque Regolith Ascent',
    briefing:
      'The rover is ascending a 22-degree loose-regolith crater rim. Wheel slip has increased drive motor power draw by 65%, threatening to exhaust reserves before reaching the relay ridge.',
    missionObjective:
      'Complete the 7-sol ascent without dropping below 25% battery reserve while maintaining at least 1.5 hrs/day of drive time.',
    constraints: [
      'Minimum battery reserve: 25% SOC',
      'Minimum drive time: 1.5 hrs/day',
      'Minimum science duty cycle: 1.0 hr/day',
    ],
    symptoms: [
      'Drive motor power draw increased by 65% due to regolith slip.',
      'Extended science spectrometer runs are compounding daily deficit.',
    ],
    baseConfig: {
      ...DEFAULT_ROVER_CONFIG,
      name: 'Rescue-02 (Crater Ascent)',
      missionDurationDays: 7,
      initialBatteryPct: 75,
      minReservePct: 25,
    },
    defaultFailure: {
      solarReductionPct: 10,
      drivePowerMultiplier: 1.65,
      batteryCapacityMultiplier: 1.0,
      extraScienceHours: 1.5,
    },
    recommendedDecision: {
      driveHoursPerDay: 1.5,
      scienceHoursPerDay: 1.5,
      commsHoursPerDay: 0.75,
      panelUpgradeW: 0,
      batteryUpgradeWh: 0,
    },
    minScienceHoursRequired: 1.0,
    minDriveHoursRequired: 1.5,
    targetDays: 7,
  },
  {
    id: 'thermal-battery-degradation',
    title: 'Mission Rescue — Cold-Soak Battery Degradation',
    subtitle: 'Polar Shadowing & Usable Capacity Loss',
    briefing:
      'Unexpectedly low night temperatures have reduced usable lithium-ion battery capacity to 65% of nominal. Morning heater loads and full science schedules are causing rapid SOC swings.',
    missionObjective:
      'Survive 12 sols with usable battery capacity at 65% without breaching the 20% reserve floor.',
    constraints: [
      'Minimum battery reserve: 20% SOC',
      'Minimum science duty cycle: 1.5 hrs/day',
      'Minimum drive duty cycle: 1.0 hr/day',
    ],
    symptoms: [
      'Usable battery capacity reduced to 65% of nominal.',
      'Solar exposure slightly reduced due to low sun angle.',
    ],
    baseConfig: {
      ...DEFAULT_ROVER_CONFIG,
      name: 'Rescue-03 (Cold-Soak)',
      missionDurationDays: 12,
      initialBatteryPct: 70,
      minReservePct: 20,
    },
    defaultFailure: {
      solarReductionPct: 20,
      drivePowerMultiplier: 1.15,
      batteryCapacityMultiplier: 0.65,
      extraScienceHours: 0,
    },
    recommendedDecision: {
      driveHoursPerDay: 1.0,
      scienceHoursPerDay: 1.5,
      commsHoursPerDay: 0.5,
      panelUpgradeW: 20,
      batteryUpgradeWh: 0,
    },
    minScienceHoursRequired: 1.5,
    minDriveHoursRequired: 1.0,
    targetDays: 12,
  },
];

export function evaluateRescueScenario(
  scenario: RescueScenario,
  failure: RescueFailureInjection,
  decision: RescueDecision
): RescueOutcome {
  const effectiveConfig: RoverConfig = {
    ...scenario.baseConfig,
    solarPanelRatedW:
      (scenario.baseConfig.solarPanelRatedW + Math.max(0, decision.panelUpgradeW)) *
      Math.max(0.05, 1 - failure.solarReductionPct / 100),
    drivePowerW: scenario.baseConfig.drivePowerW * Math.max(1, failure.drivePowerMultiplier),
    batteryCapacityWh:
      (scenario.baseConfig.batteryCapacityWh + Math.max(0, decision.batteryUpgradeWh)) *
      Math.max(0.1, failure.batteryCapacityMultiplier),
    driveHoursPerDay: Math.max(0, decision.driveHoursPerDay),
    scienceHoursPerDay: Math.max(0, decision.scienceHoursPerDay + failure.extraScienceHours),
    commsHoursPerDay: Math.max(0, decision.commsHoursPerDay),
  };

  const simulation = simulateRoverPower(effectiveConfig);
  const reservesMaintained = simulation.minSocPct >= effectiveConfig.minReservePct;
  const criticalSubsystemsOperational =
    decision.scienceHoursPerDay >= scenario.minScienceHoursRequired &&
    decision.driveHoursPerDay >= scenario.minDriveHoursRequired &&
    decision.commsHoursPerDay >= 0.5;

  const baseScience = scenario.baseConfig.scienceHoursPerDay || 1;
  const baseDrive = scenario.baseConfig.driveHoursPerDay || 1;
  const scienceCapSacrificedPct = Math.max(
    0,
    Math.round(((baseScience - decision.scienceHoursPerDay) / baseScience) * 100)
  );
  const mobilityCapSacrificedPct = Math.max(
    0,
    Math.round(((baseDrive - decision.driveHoursPerDay) / baseDrive) * 100)
  );

  const firstFailedDay = simulation.timeline.find((d) => d.belowReserve || d.batteryEnergyWh <= 0);
  const daysAchieved = firstFailedDay ? firstFailedDay.day - 1 : scenario.targetDays;

  const objectiveCompleted =
    reservesMaintained && criticalSubsystemsOperational && daysAchieved >= scenario.targetDays;

  const consequences: string[] = [];
  if (scienceCapSacrificedPct > 0) {
    consequences.push(
      `Science duty cycle reduced by ${scienceCapSacrificedPct}%, trading data volume for power margin.`
    );
  }
  if (mobilityCapSacrificedPct > 0) {
    consequences.push(
      `Mobility duty cycle reduced by ${mobilityCapSacrificedPct}%, slowing traverse progress.`
    );
  }
  if (decision.panelUpgradeW > 0 || decision.batteryUpgradeWh > 0) {
    consequences.push(
      `Hypothetical hardware upgrade (+${decision.panelUpgradeW} W solar, +${decision.batteryUpgradeWh} Wh battery) applied.`
    );
  }
  if (!reservesMaintained) {
    consequences.push(
      `Battery SOC fell to ${simulation.minSocPct}%, breaching the ${effectiveConfig.minReservePct}% reserve floor.`
    );
  }
  if (!criticalSubsystemsOperational) {
    consequences.push(
      'Critical subsystem duty-cycle requirements were not met (check science, drive, or comms hours).'
    );
  }
  if (objectiveCompleted) {
    consequences.push(
      `Mission objective achieved: all ${scenario.targetDays} sols completed above reserve with required subsystems active.`
    );
  }

  return {
    scenarioId: scenario.id,
    effectiveConfig,
    simulation,
    reservesMaintained,
    criticalSubsystemsOperational,
    scienceCapSacrificedPct,
    mobilityCapSacrificedPct,
    daysAchieved,
    objectiveCompleted,
    consequences,
  };
}
