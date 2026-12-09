import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MOCK_MODE } from "./config";
import { Colors, Fonts } from "../constants/Styles";

/** Selo fixo para deixar claro, no APK, que os dados são simulados. */
export function MockBadge() {
  const insets = useSafeAreaInsets();
  if (!MOCK_MODE) return null;
  return (
    <View pointerEvents="none" style={[styles.badge, { top: insets.top + 4 }]}>
      <Text style={styles.text}>MODO MOCK</Text>
    </View>
  );
}

/** Dica dos cenários, exibida na tela de login. */
export function MockLoginHint() {
  if (!MOCK_MODE) return null;
  return (
    <Text style={styles.hint}>
      Modo mock: qualquer e-mail/senha entra. Para outros cenários, inclua no
      e-mail: emdia, trocaja, hoje, atrasado, semetiqueta, veiculopendente,
      semveiculo, pendente ou rejeitado.
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: "absolute",
    right: 8,
    zIndex: 9999,
    elevation: 9999,
    backgroundColor: "rgba(224, 112, 112, 0.92)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  text: {
    color: "#FFFFFF",
    fontSize: 10,
    fontFamily: Fonts.bold,
    letterSpacing: 0.5,
  },
  hint: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 17,
  },
});
