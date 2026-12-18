import { Tabs } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Colors, Fonts } from "@/src/constants/Styles";
import { ICONS, Icon } from "@/components/ui";

/** Abas visíveis, na ordem do componente "TabCliente" do canvas. */
const TABS = [
  { name: "home", label: "Início", icon: ICONS.home },
  { name: "history", label: "Histórico", icon: ICONS.list },
  { name: "profile", label: "Perfil", icon: ICONS.user },
] as const;

function TabCliente({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;

  // Termos de uso abre em tela cheia, sem a barra (artboard "Termos").
  if (!TABS.some((t) => t.name === current)) return null;

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { height: 84 + insets.bottom, paddingBottom: insets.bottom }]}
    >
      {TABS.map((tab) => {
        const route = state.routes.find((r) => r.name === tab.name);
        if (!route) return null;
        const focused = current === tab.name;
        const color = focused ? Colors.primary : Colors.textSecondary;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <TouchableOpacity
            key={tab.name}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            activeOpacity={0.7}
            style={styles.item}
          >
            <Icon d={tab.icon} color={color} />
            <Text
              style={[
                styles.label,
                { color, fontFamily: focused ? Fonts.extrabold : Fonts.semibold },
              ]}
            >
              {tab.label}
            </Text>
            <View
              style={[
                styles.mark,
                { backgroundColor: focused ? Colors.primary : "transparent" },
              ]}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => <TabCliente {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: Colors.background },
      }}
    >
      <Tabs.Screen
        name="home"
        // A Home abre o Veículo dentro desta pilha; ao sair da aba, volta
        // para a Home para a aba não ficar presa no Veículo.
        options={{ title: "Início", popToTopOnBlur: true }}
      />
      <Tabs.Screen name="history" options={{ title: "Histórico" }} />
      <Tabs.Screen name="profile" options={{ title: "Perfil" }} />
      <Tabs.Screen name="termsOfUse" options={{ href: null }} />
      <Tabs.Screen name="account" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  label: {
    fontSize: 12,
  },
  mark: {
    width: 20,
    height: 3,
    borderRadius: 3,
  },
});
