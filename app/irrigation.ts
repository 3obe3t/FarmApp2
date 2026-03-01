import { AppState, CropInfo, CROP_CATALOG, Zone } from "./state";
import { getMockWeather } from "./weather";

/**
 * What the calculator returns for a zone.
 * This is "computed" data: we don't store it permanently yet.
 */
export type IrrigationRecommendation = {
  zoneId: string;
  cropName: string;
  amountMm: number;
  intervalDays: number;
  nextIrrigationISO: string; // ISO date string
  reason: string; // short explanation (useful for IA + transparency)
};

/**
 * Utility: add N days to "now" and return ISO string.
 */
function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

/**
 * 1) Start from crop base values.
 * 2) If the user made a manual override for this zone, use it instead.
 * 3) Return a recommendation, including a simple explanation ("reason").
 *
 * Later we will extend this using weather + season.
 */
export function getRecommendationForZone(
  zone: Zone,
  state: AppState
): IrrigationRecommendation | null {
  // If crop isn't set, we can't compute a schedule
  if (!zone.crop) return null;

  const cropInfo: CropInfo = CROP_CATALOG[zone.crop];

  // Base schedule comes from the crop catalog
  // Base schedule comes from the crop catalog
let intervalDays = cropInfo.baseIntervalDays;
let amountMm = cropInfo.baseAmountMm;

const weather = getMockWeather(state.settings);
let reason = `Base values for ${cropInfo.name}. Weather: ${weather.summary}.`;

// Weather influence (simple, explainable rules):
// 1) If rain is expected, reduce irrigation amount.
// 2) If it's hot, increase irrigation amount slightly.
// These are intentionally simple for the first draft.

if (weather.rainNext24hMm >= 8) {
  amountMm = Math.max(0, amountMm - 10);
  reason += ` Heavy rain expected (${weather.rainNext24hMm}mm), reducing irrigation by 10mm.`;
} else if (weather.rainNext24hMm >= 3) {
  amountMm = Math.max(0, amountMm - 5);
  reason += ` Some rain expected (${weather.rainNext24hMm}mm), reducing irrigation by 5mm.`;
}

if (weather.temperatureC >= 28) {
  amountMm = amountMm + 3;
  reason += ` High temperature (${weather.temperatureC}°C), increasing irrigation by 3mm.`;
} else if (weather.temperatureC <= 5) {
  amountMm = Math.max(0, amountMm - 2);
  reason += ` Low temperature (${weather.temperatureC}°C), reducing irrigation by 2mm.`;
}

// Round to a clean number for UI readability
amountMm = Math.round(amountMm);


  // If there is an override for this zone, apply it
  const override = state.overrides[zone.id];
  if (override) {
    amountMm = override.amountMm;
    if (override.intervalDays !== undefined) {
      intervalDays = override.intervalDays;
    }
    reason = `Manual override applied (${override.updatedAtISO}).`;
  }

  // For version 1, "next irrigation" is simply now + intervalDays.
  // Later we’ll compute this based on last irrigation event and weather.
  const nextIrrigationISO = addDaysISO(intervalDays);

  return {
    zoneId: zone.id,
    cropName: cropInfo.name,
    amountMm,
    intervalDays,
    nextIrrigationISO,
    reason,
  };
}

/**
 * Find the earliest upcoming irrigation across all zones.
 * Useful for the Dashboard ("what's next?").
 */
export function getNextIrrigationOverall(state: AppState): IrrigationRecommendation | null {
  let best: IrrigationRecommendation | null = null;

  for (const zone of state.zones) {
    const rec = getRecommendationForZone(zone, state);
    if (!rec) continue;

    if (!best) {
      best = rec;
      continue;
    }

    const recTime = new Date(rec.nextIrrigationISO).getTime();
    const bestTime = new Date(best.nextIrrigationISO).getTime();
    if (recTime < bestTime) best = rec;
  }

  return best;
}
