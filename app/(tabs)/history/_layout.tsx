import { Stack } from "expo-router";
import { Colors } from "@/src/constants/Styles";

export const unstable_settings = {
  initialRouteName: "index",
};

/** Aba Histórico: lista (index) → Etiqueta (label). */
export default function HistoryLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="label" />
    </Stack>
  );
}
