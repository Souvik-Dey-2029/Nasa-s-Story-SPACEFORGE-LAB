import type { MentorContext } from './types.ts';

export interface MentorResponse {
  summary: string;
  keyFindings: string[];
  recommendations: string[];
  groundingNote: string;
}

/**
 * Deterministic Engineering Mentor engine.
 * Operates strictly on the provided simulation context without inventing telemetry.
 */
export function generateMentorExplanation(
  ctx: MentorContext,
  question?: string
): MentorResponse {
  const findings: string[] = [];
  const recommendations: string[] = [];

  if (ctx.result && ctx.config) {
    const { result, config } = ctx;
    findings.push(
      `Daily generation is ${result.dailyGenerationWh} Wh vs. consumption of ${result.dailyConsumptionWh} Wh (net ${result.netDailyEnergyWh >= 0 ? '+' : ''}${result.netDailyEnergyWh} Wh/day).`
    );
    findings.push(
      `Battery SOC reaches a minimum of ${result.minSocPct}% and ends at ${result.finalSocPct}% (reserve floor: ${config.minReservePct}%).`
    );

    if (!result.viable) {
      recommendations.push(
        'Increase solar panel rated output or reduce drive/science duty-cycle hours to restore a positive net daily energy balance.'
      );
    } else {
      recommendations.push(
        'Configuration is viable within the simplified educational model; consider testing a dust-storm environmental factor (e.g. 0.45) to verify margin.'
      );
    }
  }

  if (ctx.rescueOutcome) {
    const o = ctx.rescueOutcome;
    findings.push(
      `Rescue outcome: ${o.objectiveCompleted ? 'OBJECTIVE COMPLETED' : 'OBJECTIVE NOT MET'} (${o.daysAchieved} sols achieved).`
    );
    if (o.scienceCapSacrificedPct > 0 || o.mobilityCapSacrificedPct > 0) {
      findings.push(
        `Trade-off: ${o.scienceCapSacrificedPct}% science capacity and ${o.mobilityCapSacrificedPct}% mobility capacity were sacrificed to conserve energy.`
      );
    }
    if (!o.reservesMaintained) {
      recommendations.push(
        'Battery reserve floor was breached. Reduce non-essential science/comms hours or add a hypothetical panel/battery upgrade.'
      );
    }
  }

  if (ctx.designEvaluation) {
    const d = ctx.designEvaluation;
    findings.push(
      `Total rover mass is ${d.totalMassKg} kg with ${d.solarRatedW} W solar and ${d.batteryCapacityWh} Wh battery.`
    );
    if (!d.compatible) {
      recommendations.push(
        `Resolve ${d.warnings.length} compatibility constraint(s): ${d.warnings[0]}`
      );
    }
  }

  const summaryPrefix = question
    ? `Engineering analysis for "${question}": `
    : `Engineering analysis for ${ctx.module}: `;

  const summary =
    findings.length > 0
      ? summaryPrefix + findings[0]
      : `${summaryPrefix}Configure parameters and run a simulation to receive grounded engineering feedback.`;

  return {
    summary,
    keyFindings: findings,
    recommendations,
    groundingNote:
      'Generated deterministically from current simulation inputs and outputs (simplified educational model).',
  };
}

export const generateMentorResponse = generateMentorExplanation;
