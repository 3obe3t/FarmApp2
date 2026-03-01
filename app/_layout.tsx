import { Stack } from "expo-router";
import { AppStateProvider } from "./AppStateContext";

export default function Layout() {
  return (
    <AppStateProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AppStateProvider>
  );
}
