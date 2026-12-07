import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Animated,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  AlignLeft,
  Camera,
  Droplet,
  LogOut,
  Star,
  User,
} from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import {
  Colors,
  Spacing,
  BorderRadius,
  FontSizes,
  FontWeights,
} from "@/src/constants/Styles";
import { ScreenHeader } from "@/components/ui";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { authStorage } from "@/src/api/authStorage";
import {
  useCurrentCustomer,
  useUploadCustomerProfilePhoto,
} from "@/src/api/hooks/useCustomer";
import { API_BASE_URL } from "@/src/api/axios";
import { getApiErrorMessage } from "@/src/api/errors";
import { getMainVehicle } from "@/src/utils/vehicleMaintenance";
import { MOCK_MODE } from "@/src/mock/config";

// Modo mock: a foto "do servidor" é um asset local (offline).
const MOCK_AVATAR = require("@/src/mock/assets/avatar.png");

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [username, setUsername] = useState("Usuário");
  const [customerId, setCustomerId] = useState("");
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const { mutateAsync: uploadProfilePhoto, isPending: isUploadingPhoto } =
    useUploadCustomerProfilePhoto();
  const { data: customer } = useCurrentCustomer();
  const resolvedCustomerId = customer?.id ?? customerId;

  const vehicleCount = customer?.vehicles?.length ?? 0;
  const mainVehicle = getMainVehicle(customer);
  const mainVehicleLabel = mainVehicle
    ? [mainVehicle.model, mainVehicle.year || null].filter(Boolean).join(" ")
    : "";
  const labelCount =
    customer?.vehicles?.reduce(
      (total, vehicle) => total + (vehicle.labels?.length ?? 0),
      0,
    ) ?? 0;

  useEffect(() => {
    const loadProfileData = async () => {
      const storedUsername = await authStorage.getUsername();
      const storedUserId = await authStorage.getUserId();
      const storedToken = await authStorage.getToken();

      if (storedUsername) {
        setUsername(storedUsername);
      }

      if (storedUserId) {
        setCustomerId(storedUserId);
      }

      setAuthToken(storedToken);
    };

    loadProfileData();
  }, []);

  useEffect(() => {
    if (customer?.name) {
      setUsername(customer.name);
    }
  }, [customer?.name]);

  const handleLogoutPress = () => {
    setShowMenu(false);
    setShowLogoutModal(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleCloseModal = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setShowLogoutModal(false);
    });
  };

  const handleConfirmLogout = async () => {
    try {
      await authStorage.clear();
      queryClient.clear();
      handleCloseModal();
      setTimeout(() => {
        router.replace("/(auth)/login");
      }, 200);
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  const handleOpenTerms = () => {
    setShowMenu(false);
    router.push("/termsOfUse");
  };

  const handleOpenNotifications = () => {
    Alert.alert(
      "Notificações",
      "As configurações de notificação estarão disponíveis em breve.",
    );
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.navigate("/(tabs)/home");
    }
  };

  const handlePickProfileImage = async () => {
    if (isUploadingPhoto) {
      return;
    }

    if (!resolvedCustomerId) {
      Alert.alert("Erro", "Não foi possível identificar o usuário para enviar a foto.");
      return;
    }

    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert("Permissão necessária", "Permita o acesso à galeria para escolher uma foto.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.length) {
      return;
    }

    const asset = result.assets[0];

    try {
      setProfileImageUri(asset.uri);
      await uploadProfilePhoto({
        customerId: resolvedCustomerId,
        imageUri: asset.uri,
        fileName: asset.fileName ?? `profile-${Date.now()}.jpg`,
        mimeType: asset.mimeType ?? "image/jpeg",
      });
    } catch (error: any) {
      console.log("[ProfilePhoto] upload erro:", error?.response?.status, error?.response?.data);
      Alert.alert(
        "Erro no envio",
        getApiErrorMessage(error, "Não foi possível enviar a foto de perfil."),
      );
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader
        title="Perfil"
        onBack={handleBack}
        onMenu={() => setShowMenu(true)}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.avatarSection}>
          <TouchableOpacity
            style={styles.avatar}
            activeOpacity={0.85}
            onPress={handlePickProfileImage}
            disabled={isUploadingPhoto}
            accessibilityLabel="Alterar foto de perfil"
          >
            {profileImageUri ? (
              <Image source={{ uri: profileImageUri }} style={styles.avatarImage} />
            ) : MOCK_MODE && customer?.hasProfilePhoto ? (
              <Image source={MOCK_AVATAR} style={styles.avatarImage} />
            ) : customer?.hasProfilePhoto && resolvedCustomerId && authToken ? (
              <Image
                source={{
                  uri: `${API_BASE_URL}/customers/${resolvedCustomerId}/profile-photo`,
                  headers: { Authorization: `Bearer ${authToken}` },
                }}
                style={styles.avatarImage}
              />
            ) : (
              <User color={Colors.ink} size={64} strokeWidth={2} />
            )}

            <View style={styles.cameraBadge}>
              {isUploadingPhoto ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Camera color="#FFFFFF" size={16} strokeWidth={2.5} />
              )}
            </View>
          </TouchableOpacity>

          <Text style={styles.userName}>{username}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, styles.statCardTall]}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Veículos{"\n"}cadastrados</Text>
              <Droplet color={Colors.ink} fill={Colors.ink} size={22} />
            </View>
            <Text style={styles.statLabel}>{vehicleCount}</Text>
            {!!mainVehicleLabel && (
              <Text style={[styles.statLabel, styles.statFooter]} numberOfLines={2}>
                {mainVehicleLabel}
              </Text>
            )}
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Números de{"\n"}etiquetas</Text>
            <Text style={styles.statValue}>{labelCount}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Configuração</Text>

        <View style={styles.settingsPanel}>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleOpenNotifications}
            activeOpacity={0.7}
          >
            <View style={[styles.settingIcon, styles.settingIconDark]}>
              <Star color="#FFFFFF" size={18} strokeWidth={2} />
            </View>
            <Text style={styles.settingLabel}>Notificação</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleOpenTerms}
            activeOpacity={0.7}
          >
            <View style={[styles.settingIcon, styles.settingIconLight]}>
              <AlignLeft color={Colors.ink} size={18} strokeWidth={2} />
            </View>
            <Text style={styles.settingLabel}>Termos de uso</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.spacer} />

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogoutPress}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutText}>Sair do perfil</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Menu (≡) */}
      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableOpacity
          style={styles.menuBackdrop}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View style={[styles.menu, { top: insets.top + 56 }]}>
            <TouchableOpacity style={styles.menuItem} onPress={handleOpenTerms}>
              <AlignLeft color={Colors.ink} size={18} />
              <Text style={styles.menuItemText}>Termos de uso</Text>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <TouchableOpacity style={styles.menuItem} onPress={handleLogoutPress}>
              <LogOut color={Colors.ink} size={18} />
              <Text style={styles.menuItemText}>Sair do perfil</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Confirmação de saída */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="none"
        onRequestClose={handleCloseModal}
      >
        <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={handleCloseModal}
          />

          <Animated.View
            style={[
              styles.modalContent,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    scale: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.9, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.modalTitle}>Sair do perfil</Text>
            <Text style={styles.modalDescription}>
              Tem certeza que deseja sair? Você precisará fazer login novamente.
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={handleCloseModal}
                activeOpacity={0.7}
              >
                <Text style={styles.modalButtonCancelText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalButtonConfirm}
                onPress={handleConfirmLogout}
                activeOpacity={0.8}
              >
                <Text style={styles.modalButtonConfirmText}>Sair</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </View>
  );
}

const AVATAR = 150;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.lg,
  },

  avatarSection: {
    alignItems: "center",
    marginTop: Spacing.md,
  },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    backgroundColor: Colors.avatarBg,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: AVATAR / 2,
  },
  cameraBadge: {
    position: "absolute",
    right: 6,
    bottom: 6,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.ink,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.background,
  },
  userName: {
    marginTop: Spacing.md,
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    textAlign: "center",
  },

  statsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.cardBg,
  },
  statCardTall: {
    minHeight: 150,
  },
  statHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  statLabel: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },
  statFooter: {
    marginTop: Spacing.md,
  },
  statValue: {
    fontSize: 40,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginLeft: Spacing.md,
  },

  sectionTitle: {
    marginTop: Spacing.xxl,
    marginBottom: Spacing.lg,
    marginLeft: Spacing.md,
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },
  settingsPanel: {
    flexDirection: "row",
    gap: Spacing.xl,
    backgroundColor: Colors.panel,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    marginHorizontal: Spacing.md,
  },
  settingItem: {
    alignItems: "center",
    gap: Spacing.sm,
  },
  settingIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  settingIconDark: {
    backgroundColor: Colors.ink,
  },
  settingIconLight: {
    backgroundColor: Colors.cardBg,
  },
  settingLabel: {
    fontSize: FontSizes.xs + 1,
    color: Colors.textPrimary,
  },

  spacer: {
    flexGrow: 1,
    minHeight: Spacing.xxl,
  },
  logoutButton: {
    alignSelf: "flex-start",
    marginLeft: Spacing.md,
    backgroundColor: Colors.ink,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
  },
  logoutText: {
    color: "#FFFFFF",
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.medium,
  },

  // Menu ≡
  menuBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.15)",
  },
  menu: {
    position: "absolute",
    right: Spacing.lg,
    minWidth: 200,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.xs,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md - 2,
  },
  menuItemText: {
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
  },

  // Modal de confirmação
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.overlay,
  },
  modalContent: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    width: "85%",
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  modalDescription: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  modalButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  modalButtonCancel: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 14,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  modalButtonCancelText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.ink,
  },
  modalButtonConfirm: {
    flex: 1,
    backgroundColor: Colors.ink,
    paddingVertical: 14,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  modalButtonConfirmText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: "#FFFFFF",
  },
});
