import {
  SensorInput,
  ThreatFactor,
  ThreatLevel,
  ThreatPredictionResult,
} from '../types';

const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, v));

export function classifyThreat(score: number): ThreatLevel {
  if (score <= 30) return 'Low';
  if (score <= 60) return 'Moderate';
  if (score <= 80) return 'High';
  return 'Critical';
}

export function predictThreat(input: SensorInput): ThreatPredictionResult {
  const groundVibration = clamp(input.groundVibration, 0, 100);
  const windSpeed = clamp(input.windSpeed, 0, 160);
  const temperature = clamp(input.temperature, 10, 75);
  const atmosphericPressure = clamp(input.atmosphericPressure, 92, 104);
  const sandstormIntensity = clamp(input.sandstormIntensity, 0, 100);
  const previousWormActivity = clamp(input.previousWormActivity, 0, 100);

  const factorSpecs = [
    {
      name: 'Ground Vibration',
      value: groundVibration,
      unit: 'Hz idx',
      weight: 0.28,
      normalized: groundVibration,
      explanation:
        groundVibration >= 75
          ? 'Strong harmonic tremors consistent with imminent sandworm approach.'
          : groundVibration >= 45
            ? 'Elevated seismic activity across open sand strata.'
            : 'Baseline desert seismic profile.',
    },
    {
      name: 'Previous Worm Activity',
      value: previousWormActivity,
      unit: '% idx',
      weight: 0.22,
      normalized: previousWormActivity,
      explanation:
        previousWormActivity >= 70
          ? 'Active feeding corridor based on recent sightings.'
          : previousWormActivity >= 40
            ? 'Recent wormsign logged within 25 km.'
            : 'Low recent sandworm movement.',
    },
    {
      name: 'Sandstorm Intensity',
      value: sandstormIntensity,
      unit: '%',
      weight: 0.18,
      normalized: sandstormIntensity,
      explanation:
        sandstormIntensity >= 70
          ? 'Severe Coriolis dust wall degrading visibility and radar.'
          : sandstormIntensity >= 40
            ? 'Moderate grit increasing wear and drift.'
            : 'Clear horizon for ornithopter flights.',
    },
    {
      name: 'Wind Speed',
      value: windSpeed,
      unit: 'km/h',
      weight: 0.14,
      normalized: clamp((windSpeed / 140) * 100),
      explanation:
        windSpeed >= 95
          ? 'Gale-force desert winds grounding light carryalls.'
          : windSpeed >= 55
            ? 'Strong gusts affecting convoy velocity.'
            : 'Manageable surface wind conditions.',
    },
    {
      name: 'Surface Temperature',
      value: temperature,
      unit: '°C',
      weight: 0.1,
      normalized: clamp(((temperature - 22) / 48) * 100),
      explanation:
        temperature >= 56
          ? 'Extreme thermal load driving rapid stillsuit water loss.'
          : temperature >= 44
            ? 'High midday heat; enforce hydration cadence.'
            : 'Nominal surface operating temperature.',
    },
    {
      name: 'Atmospheric Pressure',
      value: atmosphericPressure,
      unit: 'kPa',
      weight: 0.08,
      normalized: clamp(((102.5 - atmosphericPressure) / 10.5) * 100),
      explanation:
        atmosphericPressure <= 96
          ? 'Rapid barometric trough indicates severe storm forming.'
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

  let interactionPenalty = 0;
  const notes: string[] = [];
  if (groundVibration >= 65 && previousWormActivity >= 60) {
    interactionPenalty += 8;
    notes.push('Seismic spike coincides with active worm corridor (+8)');
  }
  if (sandstormIntensity >= 65 && windSpeed >= 80) {
    interactionPenalty += 5;
    notes.push('High-wind storm synergy limits carryall rescue (+5)');
  }
  if (atmosphericPressure <= 96.5 && sandstormIntensity >= 50) {
    interactionPenalty += 4;
    notes.push('Barometric drop amplifying Coriolis front (+4)');
  }

  const score = Math.round(
    clamp(factors.reduce((acc, f) => acc + f.contribution, 0) + interactionPenalty, 0, 100)
  );
  const level = classifyThreat(score);

  const recommendations: string[] =
    level === 'Critical'
      ? [
          'IMMEDIATE ACTION: Trigger evacuation protocol and lift all harvester crews by carryall.',
          'Activate perimeter thumper decoys away from Sietch Tabr.',
          'Seal windtrap baffles and engage reserve cistern lockdown.',
        ]
      : level === 'High'
        ? [
            'Suspend non-essential mining in Southern Dunes and Red Chasm.',
            'Reroute transport along Shield Wall rock shelves.',
            'Keep medevac carryalls on 5-minute hot standby.',
          ]
        : level === 'Moderate'
          ? [
              'Poll seismic beacons every 10 seconds.',
              'Assign spotter ornithopters to active harvesters.',
              'Inspect stillsuit seals and convoy dust filters.',
            ]
          : [
              'Conditions optimal for standard Spice extraction.',
              'Perform scheduled windtrap calibration.',
            ];

  return {
    score,
    level,
    factors,
    interactionPenalty,
    interactionNote: notes.length ? notes.join(' • ') : null,
    recommendations,
    isSimulated: true,
    calculatedAt: new Date().toISOString(),
  };
}
