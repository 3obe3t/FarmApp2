import { Settings } from "./state";

export type WeatherSnapshot = {
  fetchedAtISO: string;
  temperatureC: number;
  rainNext24hMm: number;
  summary: string;
};

/**
 * MOCK weather source (no API yet).
 * We keep it deterministic + explainable:
 * - temperature and rain change depending on month (season)
 * - locationName is included only for transparency in the UI/reasoning
 */
export function getMockWeather(settings: Settings): WeatherSnapshot {
  const now = new Date();
  const month = now.getMonth(); // 0=Jan ... 11=Dec

  // Simple seasonal model for Timisoara-like climate (rough, explainable)
  // You can refine these later or swap with real API.
  let temperatureC = 12;
  let rainNext24hMm = 2;
  let summary = "Mild conditions";

  if (month >= 5 && month <= 8) {
    // Jun–Sep (hotter)
    temperatureC = 28;
    rainNext24hMm = 0;
    summary = "Hot and dry";
  } else if (month >= 2 && month <= 4) {
    // Mar–May
    temperatureC = 16;
    rainNext24hMm = 3;
    summary = "Spring showers possible";
  } else if (month >= 9 && month <= 10) {
    // Oct–Nov
    temperatureC = 10;
    rainNext24hMm = 6;
    summary = "Cool and rainy";
  } else {
    // Dec–Feb
    temperatureC = 3;
    rainNext24hMm = 4;
    summary = "Cold season";
  }

  return {
    fetchedAtISO: now.toISOString(),
    temperatureC,
    rainNext24hMm,
    summary: `${summary} (${settings.locationName})`,
  };
}
