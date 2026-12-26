import {
  SensorInput,
  ThreatFactor,
  ThreatLevel,
  ThreatPredictionResult,
} from '../types';

const clamp = (value: number, min = 0, max = 100) =>
  Math.max(min, Math.min(max, value));

export function classifyThreat(score: number): ThreatLevel {
  if (score <= 30) return 'Low';
  if (score <= 60) return 'Moderate';
  if (score <= 80) return 'High';
  return 'Critical';
}

/**
 * Rule-based environmental & sandworm threat prediction engine.
 * Calculates a deterministic 0-100 risk score strictly from sensor inputs,
 * provides per-factor weighted contributions, compound interaction penalties,
 * and context-aware tactical recommendations.
 */
export function predictThreat(input: SensorInput): ThreatPredictionResult {
  const groundVibration = clamp(Number(input.groundVibration) || 0, 0, 100);
  const windSpeed = clamp(Number(input.windSpeed) || 0, 0, 160);
  const temperature = clamp(Number(input.temperature) || 10, 10, 75);
  const atmosphericPressure = clamp(Number(input.atmosphericPressure) || 101, 92, 104);
  const sandstormIntensity = clamp(Number(input.sandstormIntensity) || 0, 0, 100);
  const previousWormActivity = clamp(Number(input.previousWormActivity) || 0, 0, 100);

  // Normalized 0..100 risk values per sensor
  const normVibration = groundVibration;
  const normWind = clamp((windSpeed / 140) * 100);
  const normTemp = clamp(((temperature - 22) / 48) * 100);
  // Lower pressure signals approaching Coriolis squalls
  const normPressure = clamp(((102.5 - atmosphericPressure) / 10.5) * 100);
  const normStorm = sandstormIntensity;
  const normHistory = previousWormActivity;

  const factorSpecs = [
    {
      name: 'Ground Vibration',
      value: groundVibration,
      unit: 'Hz idx',
      weight: 0.28,
      normalized: normVibration,
      explanation:
        groundVibration >= 75
          ? 'Strong harmonic tremors consistent with imminent sandworm approach.'
          : groundVibration >= 45
            ? 'Elevated seismic activity detected across open sand strata.'
            : 'Baseline desert seismic profile; minimal rhythmic disturbance.',
    },
    {
      name: 'Previous Worm Activity',
      value: previousWormActivity,
      unit: '% idx',
      weight: 0.22,
      normalized: normHistory,
      explanation:
        previousWormActivity >= 70
          ? 'High frequency of recent sightings places sector in active feeding corridor.'
          : previousWormActivity >= 40
            ? 'Recent wormsign logged within 25 km perimeter.'
            : 'Low recent sandworm movement in monitored sectors.',
    },
    {
      name: 'Sandstorm Intensity',
      value: sandstormIntensity,
      unit: '%',
      weight: 0.18,
      normalized: normStorm,
      explanation:
        sandstormIntensity >= 70
          ? 'Severe Coriolis dust wall degrading visibility and radar lock.'
          : sandstormIntensity >= 40
            ? 'Moderate airborne grit increasing equipment wear and drift.'
            : 'Clear horizon; safe ornithopter flight envelope.',
    },
    {
      name: 'Wind Speed',
      value: windSpeed,
      unit: 'km/h',
      weight: 0.14,
      normalized: normWind,
      explanation:
        windSpeed >= 95
          ? 'Gale-force desert winds capable of grounding light carryalls.'
          : windSpeed >= 55
            ? 'Strong gusts affecting convoy speed and dust dispersion.'
            : 'Manageable surface wind conditions.',
    },
    {
      name: 'Surface Temperature',
      value: temperature,
      unit: '°C',
      weight: 0.1,
      normalized: normTemp,
      explanation:
        temperature >= 56
          ? 'Extreme thermal load driving elevated stillsuit water loss.'
          : temperature >= 44
            ? 'High midday heat; enforce hydration cadence.'
            : 'Nominal operating temperature for field crews.',
    },
    {
      name: 'Atmospheric Pressure',
      value: atmosphericPressure,
      unit: 'kPa',
      weight: 0.08,
      normalized: normPressure,
      explanation:
        atmosphericPressure <= 96
          ? 'Rapid barometric trough indicates severe storm front forming.'
          : atmosphericPressure <= 99.5
            ? 'Falling pressure suggests destabilizing wind currents.'
            : 'Stable atmospheric pressure envelope.',
    },
  ];

  const factors: ThreatFactor[] = factorSpecs.map((spec) => ({
    name: spec.name,
    value: Number(spec.value.toFixed(1)),
    unit: spec.unit,
    weight: spec.weight,
    normalized: Math.round(spec.normalized),
    contribution: Number((spec.normalized * spec.weight).toFixed(1)),
    status: classifyThreat(spec.normalized),
    explanation: spec.explanation,
  }));

  const baseScore = factors.reduce((acc, f) => acc + f.contribution, 0);

  // Compound rule-based interaction penalties
  let interactionPenalty = 0;
  const interactionNotes: string[] = [];

  if (groundVibration >= 65 && previousWormActivity >= 60) {
    interactionPenalty += 8;
    interactionNotes.push('Seismic spike coincides with active worm corridor (+8 risk)');
  }
  if (sandstormIntensity >= 65 && windSpeed >= 80) {
    interactionPenalty += 5;
    interactionNotes.push('High-wind storm synergy limits carryall rescue (+5 risk)');
  }
  if (atmosphericPressure <= 96.5 && sandstormIntensity >= 50) {
    interactionPenalty += 4;
    interactionNotes.push('Barometric drop amplifying Coriolis front (+4 risk)');
  }

  const score = Math.round(clamp(baseScore + interactionPenalty, 0, 100));
  const level = classifyThreat(score);

  const recommendations: string[] = [];
  if (level === 'Critical') {
    recommendations.push('IMMEDIATE ACTION: Trigger evacuation protocol and lift all harvester crews by carryall.');
    recommendations.push('Halt ground convoys and activate Perimeter Thumper Decoys away from Sietch Tabr.');
    recommendations.push('Seal windtrap baffles and switch settlements to emergency reserve contingency.');
  } else if (level === 'High') {
    recommendations.push('Suspend non-essential mining operations in Southern Dunes and Red Chasm.');
    recommendations.push('Reroute ground transport strictly along Shield Wall rock shelves via Safe Navigation.');
    recommendations.push('Place medevac and carryall teams on 5-minute hot standby.');
  } else if (level === 'Moderate') {
    recommendations.push('Maintain continuous seismic beacon polling at 10-second intervals.');
    recommendations.push('Assign spotter ornithopters to escort active Spice harvesters.');
    recommendations.push('Verify stillsuit seals and convoy dust filters prior to departure.');
  } else {
    recommendations.push('Conditions optimal for standard Spice extraction and convoy dispatch.');
    recommendations.push('Perform routine windtrap maintenance and cistern sensor calibration.');
  }

  if (temperature >= 54) {
    recommendations.push('Thermal advisory: Increase hydration allocation +12% for exposed surface crews.');
  }
  if (sandstormIntensity >= 60) {
    recommendations.push('Sandstorm protocol: Switch navigation guidance to radar-assisted rock waypoints.');
  }

  return {
    score,
    level,
    factors,
    interactionPenalty,
    interactionNote: interactionNotes.length > 0 ? interactionNotes.join(' • ') : null,
    recommendations,
    isSimulated: true,
    calculatedAt: new Date().toISOString(),
  };
}
