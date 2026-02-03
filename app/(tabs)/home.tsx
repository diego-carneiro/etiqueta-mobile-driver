import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import {
  Colors,
  Spacing,
  BorderRadius,
  FontSizes,
  FontWeights,
  Shadows,
} from "@/src/constants/Styles";
import { useRouter } from "expo-router";
import { Car } from "lucide-react-native";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <Text style={styles.headerSubtitle}>Bem-vindo de volta,</Text>
          <Text style={styles.headerTitle}>Rafael Fernando</Text>
        </View>
        <View style={styles.headerCurve} />
      </View>

      <View style={styles.content}>
        {/* Card do veículo redesenhado */}
        <View style={styles.vehicleCard}>
          <View style={styles.vehicleIconContainer}>
            <Car color="#1E293B" size={32} strokeWidth={2} />
          </View>

          <View style={styles.vehicleInfo}>
            <Text style={styles.vehicleModel}>Fiat Argo</Text>
            <View style={styles.plateContainer}>
              <View style={styles.plateBorder}>
                <Text style={styles.plateText}>RVB2E03</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.counterSection}>
          <View style={styles.counterOuterCircle}>
            <View style={styles.counterInnerCircle}>
              <View style={styles.counterContent}>
                <Text style={styles.counterNumber}>4</Text>
                <Text style={styles.counterLabel}>DIAS</Text>
                <View style={styles.counterDivider} />
                <Text style={styles.counterSubtext}>
                  PARA A PRÓXIMA{"\n"}TROCA
                </Text>
              </View>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.detailsButton}
          onPress={() => router.push("/vehicle/details")}
          activeOpacity={0.8}
        >
          <Text style={styles.detailsButtonText}>
            Ver mais detalhes do veículo
          </Text>
          <View style={styles.detailsArrow}>
            <Text style={styles.arrowIcon}>→</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  headerContainer: {
    backgroundColor: "#1E293B",
    paddingTop: 70,
    paddingBottom: 80,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  headerSubtitle: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: FontWeights.bold,
    letterSpacing: -0.5,
  },
  headerCurve: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 40,
    backgroundColor: "#F8FAFC",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },

  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    justifyContent: "space-between",
  },
  vehicleCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  vehicleIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  vehicleInfo: {
    flex: 1,
    justifyContent: "space-around",
    flexDirection: "row",
  },
  vehicleModel: {
    fontSize: 18,
    fontWeight: FontWeights.bold,
    color: "#1E293B",
    marginBottom: 6,
  },
  plateContainer: {
    alignSelf: "flex-start",
  },
  plateBorder: {
    borderWidth: 2,
    borderColor: "#1E293B",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "#FFFFFF",
  },
  plateText: {
    fontSize: 14,
    fontWeight: FontWeights.bold,
    color: "#1E293B",
    letterSpacing: 2,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },

  counterSection: {
    alignItems: "center",
    justifyContent: "center",
  },
  counterOuterCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#F59E0B",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  counterInnerCircle: {
    width: 184,
    height: 184,
    borderRadius: 92,
    backgroundColor: "#F59E0B",
    alignItems: "center",
    justifyContent: "center",
  },
  counterContent: {
    alignItems: "center",
  },
  counterNumber: {
    color: "#FFFFFF",
    fontSize: 64,
    fontWeight: FontWeights.bold,
    lineHeight: 64,
  },
  counterLabel: {
    color: "#FFFFFF",
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    marginTop: 4,
  },
  counterDivider: {
    width: 64,
    height: 2,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    marginVertical: Spacing.sm,
  },
  counterSubtext: {
    color: "#FFFFFF",
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    textAlign: "center",
    paddingHorizontal: Spacing.md,
    lineHeight: 16,
  },

  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1E293B",
    paddingVertical: 18,
    paddingHorizontal: Spacing.lg,
    borderRadius: 16,
    shadowColor: "#1E293B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  detailsButtonText: {
    color: "#FFFFFF",
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    flex: 1,
  },
  detailsArrow: {
    width: 32,
    height: 32,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowIcon: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: FontWeights.bold,
  },
});
