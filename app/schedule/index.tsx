import { View, Text, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { useAppState } from "../AppStateContext";
import { getRecommendationForZone } from "../irrigation";

export default function ScheduleScreen() {
  const { state, isLoaded, logIrrigation } = useAppState();

  if (!isLoaded) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Loading…</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 20 }}>
      {/* TITLE */}
      <Text style={{ fontSize: 28, fontWeight: "800", marginBottom: 4 }}>
        Irrigation Schedule
      </Text>
      <Text style={{ opacity: 0.7, marginBottom: 12 }}>
        Automatically calculated per zone
      </Text>

      {/* SCHEDULE LIST */}
      <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 40 }}>
        {state.zones.map((zone) => {
          const rec = getRecommendationForZone(zone, state);
          const zoneHistory = state.history
            .filter((e) => e.zoneId === zone.id)
            .slice(0, 3);

          return (
            <View
              key={zone.id}
              style={{
                borderWidth: 1,
                borderRadius: 12,
                padding: 12,
                gap: 10,
              }}
            >
              <Text style={{ fontSize: 18, fontWeight: "700" }}>
                {zone.name}
              </Text>

              {!rec ? (
                <Text style={{ opacity: 0.6 }}>
                  Crop not set — cannot calculate schedule
                </Text>
              ) : (
                <>
                  <Text>Crop: {rec.cropName}</Text>
                  <Text>Water: {rec.amountMm} mm</Text>
                  <Text>Interval: every {rec.intervalDays} days</Text>
                  <Text>
                    Next irrigation:{" "}
                    {new Date(rec.nextIrrigationISO).toLocaleDateString()}
                  </Text>
                  <Text style={{ opacity: 0.6 }}>Reason: {rec.reason}</Text>

                  {/* LOG BUTTON (only if we can calculate) */}
                  <Pressable
                    onPress={() => logIrrigation(zone.id, rec.amountMm, "auto")}
                    style={{
                      paddingVertical: 10,
                      borderWidth: 1,
                      borderRadius: 10,
                      alignItems: "center",
                      marginTop: 6,
                    }}
                  >
                    <Text style={{ fontWeight: "700" }}>
                      Log irrigation (used {rec.amountMm}mm)
                    </Text>
                  </Pressable>
                </>
              )}

              {/* HISTORY (shows even if no crop) */}
              <View style={{ gap: 6, marginTop: 4 }}>
                <Text style={{ fontWeight: "700" }}>Recent irrigations</Text>

                {zoneHistory.length === 0 ? (
                  <Text style={{ opacity: 0.6 }}>No irrigations logged yet.</Text>
                ) : (
                  zoneHistory.map((e) => (
                    <Text key={e.id} style={{ opacity: 0.8 }}>
                      {new Date(e.dateISO).toLocaleDateString()} • {e.amountMm}mm •{" "}
                      {e.source}
                    </Text>
                  ))
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* BOTTOM BAR */}
      <View
        style={{
          flexDirection: "row",
          gap: 10,
          paddingTop: 12,
          borderTopWidth: 1,
        }}
      >
        <Pressable
          onPress={() => router.push("/schedule/edit")}
          style={{
            flex: 1,
            paddingVertical: 12,
            borderWidth: 1,
            borderRadius: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "700" }}>Edit schedule</Text>
        </Pressable>

        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.push("/"))}
          style={{
            flex: 1,
            paddingVertical: 12,
            borderWidth: 1,
            borderRadius: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "700" }}>Back</Text>
        </Pressable>
      </View>
    </View>
  );
}
