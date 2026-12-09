import { Stack } from "expo-router";
import { Colors } from "@/src/constants/Styles";

/** Aba Início: Home (index) → Veículo. */
export default function HomeLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="vehicle" />
    </Stack>
  );
}
