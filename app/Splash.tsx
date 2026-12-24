import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { Colors } from '@/src/constants/Styles';

// Deve bater com "imageWidth" do expo-splash-screen no app.json.
const LOGO_WIDTH = 160;

const LOGO = require('../assets/images/brand/ed-logo-vertical-claro.png');
const LOGO_ASPECT_RATIO = 480 / 257;

/**
 * Splash (prancha 1): fundo #121CFA e logo vertical claro com 160 dp,
 * centralizado. A splash nativa (app.json) usa a mesma imagem e largura,
 * então a troca para esta tela não tem salto visual.
 */
export default function Splash() {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Leve "respiração" do logo enquanto o app prepara sessão e fontes.
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <View style={styles.container} onLayout={() => SplashScreen.hideAsync().catch(() => {})}>
      <StatusBar style="light" />
      <Animated.Image
        source={LOGO}
        style={{
          width: LOGO_WIDTH,
          height: LOGO_WIDTH / LOGO_ASPECT_RATIO,
          opacity,
        }}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
