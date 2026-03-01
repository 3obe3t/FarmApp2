import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import { useAppState } from "./AppStateContext";
import { CROP_CATALOG, CropId } from "./state";

export default function CropsScreen() {
  const { state, isLoaded, toggleCropEnabled } = useAppState();

  if (!isLoaded) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Loading…</Text>
      </View>
    );
  }

  const crops = Object.values(CROP_CATALOG);

  return (
    <View style={{ flex: 1, padding: 20, gap: 14 }}>
      <Text style={{ fontSize: 28, fontWeight: "900" }}>Crops</Text>
      <Text style={{ opacity: 0.7 }}>
        Enable the crops you grow. Only enabled crops can be assigned to zones.
      </Text>

      {crops.map((crop) => {
        const enabled = state.enabledCrops.includes(crop.id);
        return (
          <View key={crop.id} style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 6 }}>
            <Text style={{ fontSize: 18, fontWeight: "800" }}>
              {crop.name} {enabled ? "✅" : ""}
            </Text>

            <Text style={{ opacity: 0.8 }}>{crop.description}</Text>

            <Text style={{ opacity: 0.7 }}>
              Typical schedule: every {crop.baseIntervalDays} days, {crop.baseAmountMm}mm
            </Text>

            <Pressable
              onPress={() => toggleCropEnabled(crop.id as CropId)}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderWidth: 1,
                borderRadius: 10,
                alignSelf: "flex-start",
              }}
            >
              <Text style={{ fontWeight: "700" }}>
                {enabled ? "Disable crop" : "Enable crop"}
              </Text>
            </Pressable>
          </View>
        );
      })}

      <Pressable
        onPress={() => router.back()}
        style={{ paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1, borderRadius: 10, alignSelf: "flex-start" }}
      >
        <Text>Back</Text>
      </Pressable>
    </View>
  );
}
