import { Tabs } from "expo-router";
import { Text, View, StyleSheet } from "react-native";
import { House, CalendarDays, User } from "lucide-react-native";
import { Colors, FontWeights } from "@/src/constants/Styles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return (
    <View style={styles.labelContainer}>
      <Text
        style={[
          styles.label,
          { color: focused ? Colors.primary : Colors.textPrimary },
        ]}
      >
        {label}
      </Text>
      <View
        style={[
          styles.underline,
          { backgroundColor: focused ? Colors.primary : "transparent" },
        ]}
      />
    </View>
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textPrimary,
        sceneStyle: { backgroundColor: Colors.background },
        tabBarStyle: {
          backgroundColor: Colors.background,
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          paddingTop: 10,
          paddingBottom: insets.bottom,
          height: 84 + insets.bottom,
        },
        tabBarIconStyle: {
          marginBottom: 6,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarLabel: ({ focused }) => (
            <TabLabel label="Home" focused={focused} />
          ),
          tabBarIcon: ({ color }) => (
            <House color={color} size={26} strokeWidth={2} />
          ),
        }}
      />

      <Tabs.Screen
        name="history"
        options={{
          title: "Histórico",
          tabBarLabel: ({ focused }) => (
            <TabLabel label="HISTÓRICO" focused={focused} />
          ),
          tabBarIcon: ({ color }) => (
            <CalendarDays color={color} size={26} strokeWidth={2} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          tabBarLabel: ({ focused }) => (
            <TabLabel label="PERFIL" focused={focused} />
          ),
          tabBarIcon: ({ color }) => (
            <User color={color} size={26} strokeWidth={2} />
          ),
        }}
      />

      <Tabs.Screen
        name="termsOfUse"
        options={{
          href: null,
          tabBarStyle: { display: "none" },
        }}
      />

      <Tabs.Screen
        name="vehicle/details"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  labelContainer: {
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: FontWeights.medium,
  },
  underline: {
    marginTop: 6,
    height: 2,
    width: 56,
    borderRadius: 1,
  },
});
