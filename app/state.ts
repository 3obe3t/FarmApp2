import AsyncStorage from "@react-native-async-storage/async-storage";

export type CropId = "corn" | "wheat" | "potatoes";

export type CropInfo = {
  id: CropId;
  name: string;
  description: string;
  baseIntervalDays: number;
  baseAmountMm: number;
};

export const CROP_CATALOG: Record<CropId, CropInfo> = {
  corn: {
    id: "corn",
    name: "Corn",
    description:
      "Corn prefers consistent moisture, especially during tasseling and grain fill. Avoid water stress in mid-season.",
    baseIntervalDays: 4,
    baseAmountMm: 18,
  },
  wheat: {
    id: "wheat",
    name: "Wheat",
    description:
      "Wheat typically needs less frequent irrigation. Key periods are establishment and heading/flowering.",
    baseIntervalDays: 7,
    baseAmountMm: 12,
  },
  potatoes: {
    id: "potatoes",
    name: "Potatoes",
    description:
      "Potatoes are sensitive to uneven watering. Consistent moisture helps tuber formation; avoid overwatering near harvest.",
    baseIntervalDays: 3,
    baseAmountMm: 15,
  },
};

export type LatLng = { lat: number; lng: number };

export type Zone = {
  id: string;
  name: string;
  areaHa: number;
  polygon?: LatLng[];
  crop: CropId | null;
};

export type IrrigationOverride = {
  zoneId: string;
  amountMm: number;
  intervalDays?: number;
  updatedAtISO: string;
};

export type IrrigationEvent = {
  id: string;
  zoneId: string;
  dateISO: string;
  amountMm: number;
  source: "auto" | "manual";
};

export type Settings = {
  locationName: string;
  location?: LatLng;
  notificationsEnabled: boolean;
  units: "metric" | "imperial";
};

export type AppState = {
  version: number;
  settings: Settings;
  zones: Zone[];
  enabledCrops: CropId[];
  overrides: Record<string, IrrigationOverride>;
  history: IrrigationEvent[];
};

const STORAGE_KEY = "csia_irrigation_state_v1";

export const defaultState: AppState = {
  version: 1,
  settings: {
    locationName: "Timisoara",
    notificationsEnabled: false,
    units: "metric",
  },
  zones: [{ id: "z1", name: "Zone 1", areaHa: 2.5, crop: "corn" }],
  enabledCrops: ["corn", "wheat", "potatoes"],
  overrides: {},
  history: [],
};

function safeParseJSON<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function loadState(): Promise<AppState> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  const parsed = safeParseJSON<AppState>(raw);

  if (!parsed) return defaultState;

  // Merge with defaults so newly added fields exist (migration-lite)
  return {
    ...defaultState,
    ...parsed,
    settings: { ...defaultState.settings, ...parsed.settings },
    enabledCrops: parsed.enabledCrops ?? defaultState.enabledCrops,
    zones: parsed.zones ?? defaultState.zones,
    overrides: parsed.overrides ?? {},
    history: parsed.history ?? [],
  };
}

export async function saveState(state: AppState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function makeId(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}
