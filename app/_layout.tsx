import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState, useCallback } from "react";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { useRouter, useSegments } from "expo-router";

import { queryClient } from "../src/api/queryClient";
import Splash from "./Splash";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  // const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  // const [isAuthenticated, setIsAuthenticated] = useState(false);

  // const router = useRouter();
  // const segments = useSegments();

  // Preparação inicial (splash screen)
  useEffect(() => {
    async function prepare() {
      try {
        await new Promise((resolve) => setTimeout(resolve, 1500));
      } catch (e) {
        console.warn(e);
      } finally {
        setReady(true);
      }
    }

    prepare();
  }, []);

  // ========== AUTENTICAÇÃO (COMENTADO PARA TESTES) ==========
  /*
  // Verificação de autenticação
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      console.log('🔍 Verificando autenticação...');
      const token = await AsyncStorage.getItem('userToken');
      console.log('🔑 Token encontrado:', token ? 'SIM' : 'NÃO');
      setIsAuthenticated(!!token);
    } catch (error) {
      console.error('❌ Erro ao verificar autenticação:', error);
      setIsAuthenticated(false);
    } finally {
      setIsCheckingAuth(false);
      console.log('✅ Verificação concluída');
    }
  };

  // Redirecionamento baseado em autenticação
  useEffect(() => {
    if (isCheckingAuth || !ready) {
      console.log('⏳ Aguardando preparação...');
      return;
    }

    const inAuthGroup = segments[0] === '(auth)';
    console.log('📍 Segmentos:', segments);
    console.log('🔐 Autenticado:', isAuthenticated);
    console.log('🚪 Em (auth):', inAuthGroup);

    if (!isAuthenticated && !inAuthGroup) {
      // Não autenticado tentando acessar área protegida
      console.log('➡️ Redirecionando para LOGIN');
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      // Autenticado tentando acessar login
      console.log('➡️ Redirecionando para HOME');
      router.replace('/(tabs)/home');
    }
  }, [isAuthenticated, segments, isCheckingAuth, ready]);
  */
  // ========== FIM DA AUTENTICAÇÃO ==========

  const onLayoutRootView = useCallback(async () => {
    if (ready) {
      // Removido && !isCheckingAuth para não depender da auth
      await SplashScreen.hideAsync();
    }
  }, [ready]);

  // Mostra splash apenas enquanto prepara (sem verificar auth)
  if (!ready) {
    return <Splash />;
  }

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </QueryClientProvider>
    </View>
  );
}
