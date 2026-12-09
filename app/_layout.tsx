import { Stack, useRouter, useSegments } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState, useCallback } from "react";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { Oxanium_700Bold } from "@expo-google-fonts/oxanium/700Bold";
import { Oxanium_800ExtraBold } from "@expo-google-fonts/oxanium/800ExtraBold";
import { Manrope_400Regular } from "@expo-google-fonts/manrope/400Regular";
import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_600SemiBold } from "@expo-google-fonts/manrope/600SemiBold";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import { Manrope_800ExtraBold } from "@expo-google-fonts/manrope/800ExtraBold";
import { Colors } from "../src/constants/Styles";

import { queryClient } from "../src/api/queryClient";
import { authStorage } from "../src/api/authStorage";
import { ApprovalStatus } from "../src/api/types/enums";
import Splash from "./Splash";
import { MockBadge } from "../src/mock/MockBadge";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const router = useRouter();
  const segments = useSegments();
  // Tipografia do manual da marca: Oxanium (títulos) + Manrope (texto).
  // Se o carregamento falhar, o app segue com a fonte do sistema.
  const [fontsLoaded, fontError] = useFonts({
    Oxanium_700Bold,
    Oxanium_800ExtraBold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });
  const fontsReady = fontsLoaded || !!fontError;

  useEffect(() => {
    async function prepare() {
      try {
        await new Promise((resolve) => setTimeout(resolve, 800));
      } finally {
        setReady(true);
      }
    }

    prepare();
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }

    async function syncAuthWithRoute() {
      try {
        const token = await authStorage.getToken();
        const isAuthenticated = !!token;
        const inAuthGroup = segments[0] === "(auth)";
        const onPendingApprovalScreen = segments[1] === "pending-approval";

        if (!isAuthenticated && !inAuthGroup) {
          router.replace("/(auth)/login");
          return;
        }

        if (isAuthenticated) {
          const approvalStatus = await authStorage.getApprovalStatus();

          if (approvalStatus !== ApprovalStatus.Approved) {
            if (!onPendingApprovalScreen) {
              router.replace("/(auth)/pending-approval");
            }
            return;
          }

          if (inAuthGroup) {
            router.replace("/(tabs)/home");
            return;
          }
        }
      } finally {
        setIsCheckingAuth(false);
      }
    }

    syncAuthWithRoute();
  }, [ready, segments, router]);

  const onLayoutRootView = useCallback(async () => {
    if (ready && !isCheckingAuth && fontsReady) {
      await SplashScreen.hideAsync();
    }
  }, [ready, isCheckingAuth, fontsReady]);

  if (!ready || isCheckingAuth || !fontsReady) {
    return <Splash />;
  }

  return (
    <View
      style={{ flex: 1, backgroundColor: Colors.background }}
      onLayout={onLayoutRootView}
    >
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.background },
          }}
        >
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
        <MockBadge />
      </QueryClientProvider>
    </View>
  );
}
