import { Tabs } from "expo-router";
import { House, Calendar, User } from "lucide-react-native";
import { Colors, Fonts } from "@/src/constants/Styles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        sceneStyle: { backgroundColor: Colors.background },
        tabBarStyle: {
          backgroundColor: Colors.background,
          borderTopWidth: 1,
          borderTopColor: Colors.divider,
          elevation: 0,
          shadowOpacity: 0,
          paddingTop: 8,
          paddingBottom: insets.bottom + 4,
          height: 68 + insets.bottom,
        },
        tabBarLabelStyle: {
          fontFamily: Fonts.semibold,
          fontSize: 12,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Início",
          tabBarIcon: ({ color, focused }) => (
            <House color={color} size={24} strokeWidth={focused ? 2.4 : 1.8} />
          ),
        }}
      />

      <Tabs.Screen
        name="history"
        options={{
          title: "Histórico",
          // A Home abre a Etiqueta dentro desta pilha; sem isto, ao sair da
          // aba ela ficava presa na Etiqueta e a lista não aparecia mais.
          popToTopOnBlur: true,
          tabBarIcon: ({ color, focused }) => (
            <Calendar color={color} size={24} strokeWidth={focused ? 2.4 : 1.8} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color, focused }) => (
            <User color={color} size={24} strokeWidth={focused ? 2.4 : 1.8} />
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
    </Tabs>
  );
}
