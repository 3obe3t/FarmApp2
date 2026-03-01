import { View, Text, Pressable, ScrollView } from "react-native";
import { router } from "expo-router";
import { useAppState } from "./AppStateContext";

export default function MapZones() {
  const { state, isLoaded, addZone, setZoneCrop, deleteZone } = useAppState();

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
        Map / Zones
      </Text>
      <Text style={{ opacity: 0.7, marginBottom: 12 }}>
        Manage zones and assign crops
      </Text>

      {/* SCROLLABLE ZONE LIST */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ gap: 14, paddingBottom: 20 }}
      >
        {state.zones.map((z) => (
          <View
            key={z.id}
            style={{
              borderWidth: 1,
              borderRadius: 12,
              padding: 12,
              gap: 10,
            }}
          >
            {/* ZONE HEADER */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <View>
                <Text style={{ fontSize: 18, fontWeight: "700" }}>
                  {z.name}
                </Text>
                <Text>Area: {z.areaHa} ha</Text>
                <Text>Crop: {z.crop ?? "Not set"}</Text>
              </View>

              <Pressable
                onPress={() => deleteZone(z.id)}
                style={{
                  paddingVertical: 6,
                  paddingHorizontal: 10,
                  borderWidth: 1,
                  borderRadius: 8,
                }}
              >
                <Text style={{ fontWeight: "700" }}>Delete</Text>
              </Pressable>
            </View>

            {/* CROP SELECTION */}
            <Text style={{ fontWeight: "700" }}>Assign crop:</Text>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {state.enabledCrops.map((cropId) => {
                const selected = z.crop === cropId;
                return (
                  <Pressable
                    key={cropId}
                    onPress={() => setZoneCrop(z.id, cropId)}
                    style={{
                      paddingVertical: 6,
                      paddingHorizontal: 10,
                      borderWidth: 1,
                      borderRadius: 8,
                      opacity: selected ? 1 : 0.6,
                    }}
                  >
                    <Text style={{ fontWeight: "700" }}>
                      {cropId} {selected ? "✓" : ""}
                    </Text>
                  </Pressable>
                );
              })}

              <Pressable
                onPress={() => setZoneCrop(z.id, null)}
                style={{
                  paddingVertical: 6,
                  paddingHorizontal: 10,
                  borderWidth: 1,
                  borderRadius: 8,
                }}
              >
                <Text>Clear</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* FIXED BOTTOM ACTION BAR */}
      <View
        style={{
          flexDirection: "row",
          gap: 10,
          paddingTop: 12,
          borderTopWidth: 1,
        }}
      >
        <Pressable
          onPress={() => addZone(`Zone ${state.zones.length + 1}`, 1.0)}
          style={{
            flex: 1,
            paddingVertical: 12,
            borderWidth: 1,
            borderRadius: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "700" }}>+ Zone</Text>
        </Pressable>

        <Pressable
          onPress={() =>
            router.canGoBack() ? router.back() : router.push("/")
          }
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

        <Pressable
          onPress={() => router.push("/")}
          style={{
            flex: 1,
            paddingVertical: 12,
            borderWidth: 1,
            borderRadius: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "700" }}>Dashboard</Text>
        </Pressable>
      </View>
    </View>
  );
}
