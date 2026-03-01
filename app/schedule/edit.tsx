import { View, Text, TextInput, Pressable, ScrollView } from "react-native";
import { router } from "expo-router";
import { useAppState } from "../AppStateContext";
import { getRecommendationForZone } from "../irrigation";
import { useState } from "react";

export default function EditScheduleScreen() {
  const { state, isLoaded, setOverride } = useAppState();

  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [amountMm, setAmountMm] = useState("");
  const [intervalDays, setIntervalDays] = useState("");

  if (!isLoaded) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Loading…</Text>
      </View>
    );
  }

  const selectedZone = state.zones.find((z) => z.id === selectedZoneId);
  const rec = selectedZone
    ? getRecommendationForZone(selectedZone, state)
    : null;

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 28, fontWeight: "800", marginBottom: 12 }}>
        Edit Schedule
      </Text>

      {/* ZONE SELECTION */}
      <Text style={{ fontWeight: "700" }}>Select zone:</Text>
      <ScrollView horizontal style={{ marginVertical: 10 }}>
        {state.zones.map((z) => (
          <Pressable
            key={z.id}
            onPress={() => {
              setSelectedZoneId(z.id);
              const existing = state.overrides[z.id];
              setAmountMm(
                existing ? String(existing.amountMm) : ""
              );
              setIntervalDays(
                existing?.intervalDays !== undefined
                  ? String(existing.intervalDays)
                  : ""
              );
            }}
            style={{
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderWidth: 1,
              borderRadius: 10,
              marginRight: 8,
              opacity: selectedZoneId === z.id ? 1 : 0.6,
            }}
          >
            <Text style={{ fontWeight: "700" }}>{z.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {!selectedZone ? (
        <Text style={{ opacity: 0.7 }}>
          Select a zone to edit its schedule.
        </Text>
      ) : !rec ? (
        <Text style={{ opacity: 0.7 }}>
          Crop not set — cannot override schedule.
        </Text>
      ) : (
        <>
          {/* CURRENT RECOMMENDATION */}
          <View
            style={{
              borderWidth: 1,
              borderRadius: 12,
              padding: 12,
              gap: 6,
              marginBottom: 14,
            }}
          >
            <Text style={{ fontWeight: "700" }}>Current recommendation</Text>
            <Text>Crop: {rec.cropName}</Text>
            <Text>Amount: {rec.amountMm} mm</Text>
            <Text>Interval: every {rec.intervalDays} days</Text>
          </View>

          {/* INPUTS */}
          <Text style={{ fontWeight: "700" }}>Override values</Text>

          <TextInput
            placeholder="Water amount (mm)"
            keyboardType="numeric"
            value={amountMm}
            onChangeText={setAmountMm}
            style={{
              borderWidth: 1,
              borderRadius: 10,
              padding: 10,
              marginTop: 6,
              marginBottom: 10,
            }}
          />

          <TextInput
            placeholder="Interval (days, optional)"
            keyboardType="numeric"
            value={intervalDays}
            onChangeText={setIntervalDays}
            style={{
              borderWidth: 1,
              borderRadius: 10,
              padding: 10,
              marginBottom: 14,
            }}
          />

          {/* SAVE */}
          <Pressable
            onPress={() => {
              setOverride(
                selectedZone.id,
                Number(amountMm),
                intervalDays ? Number(intervalDays) : undefined
              );
              router.back();
            }}
            style={{
              paddingVertical: 12,
              borderWidth: 1,
              borderRadius: 12,
              alignItems: "center",
            }}
          >
            <Text style={{ fontWeight: "700" }}>Save override</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
