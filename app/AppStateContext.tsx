import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { AppState, CropId, defaultState, loadState, makeId, saveState, Zone } from "./state";

type AppStateContextValue = {
  state: AppState;
  isLoaded: boolean;

  addZone: (name: string, areaHa: number) => void;
  setZoneCrop: (zoneId: string, crop: CropId | null) => void;
  toggleCropEnabled: (cropId: CropId) => void;

  deleteZone: (zoneId: string) => void;

  setOverride: (zoneId: string, amountMm: number, intervalDays?: number) => void;

  logIrrigation: (zoneId: string, amountMm: number, source: "auto" | "manual") => void;
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved state once
  useEffect(() => {
    (async () => {
      const loaded = await loadState();
      setState(loaded);
      setIsLoaded(true);
    })();
  }, []);

  // Persist whenever state changes (after initial load)
  useEffect(() => {
    if (!isLoaded) return;
    saveState(state);
  }, [state, isLoaded]);

  const addZone = (name: string, areaHa: number) => {
    const newZone: Zone = { id: makeId("zone"), name, areaHa, crop: null };
    setState((prev) => ({ ...prev, zones: [...prev.zones, newZone] }));
  };

  const setZoneCrop = (zoneId: string, crop: CropId | null) => {
    setState((prev) => ({
      ...prev,
      zones: prev.zones.map((z) => (z.id === zoneId ? { ...z, crop } : z)),
    }));
  };

  const updateZoneDetails = (zoneId: string, updates: { name?: string; areaHa?: number }) => {
  setState((prev) => ({
    ...prev,
    zones: prev.zones.map((z) => (z.id === zoneId ? { ...z, ...updates } : z)),
  }));
};

  const toggleCropEnabled = (cropId: CropId) => {
    setState((prev) => {
      const isEnabled = prev.enabledCrops.includes(cropId);
      const enabledCrops = isEnabled
        ? prev.enabledCrops.filter((c) => c !== cropId)
        : [...prev.enabledCrops, cropId];

      // If a crop is disabled, clear it from zones to keep sets consistent
      const zones = prev.zones.map((z) =>
        z.crop === cropId && !enabledCrops.includes(cropId) ? { ...z, crop: null } : z
      );

      return { ...prev, enabledCrops, zones };
    });
  };

  const deleteZone = (zoneId: string) => {
    setState((prev) => {
      const zones = prev.zones.filter((z) => z.id !== zoneId);

      // Clean related data so we don't keep "ghost" entries
      const overrides = { ...prev.overrides };
      delete overrides[zoneId];

      const history = prev.history.filter((e) => e.zoneId !== zoneId);

      return { ...prev, zones, overrides, history };
    });
  };

  const setOverride = (zoneId: string, amountMm: number, intervalDays?: number) => {
    setState((prev) => ({
      ...prev,
      overrides: {
        ...prev.overrides,
        [zoneId]: {
          zoneId,
          amountMm,
          intervalDays,
          updatedAtISO: new Date().toISOString(),
        },
      },
    }));
  };

  const logIrrigation = (zoneId: string, amountMm: number, source: "auto" | "manual") => {
    setState((prev) => ({
      ...prev,
      history: [
        {
          id: makeId("irrig"),
          zoneId,
          dateISO: new Date().toISOString(),
          amountMm,
          source,
        },
        ...prev.history,
      ],
    }));
  };

  const value = useMemo(
    () => ({
      state,
      isLoaded,
      addZone,
      setZoneCrop,
      toggleCropEnabled,
      deleteZone,
      setOverride,
      logIrrigation,
      updateZoneDetails,
    }),
    [state, isLoaded]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
