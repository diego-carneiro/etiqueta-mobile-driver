import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';

const LOGO = require('../assets/images/logo.png');
const LOGO_ASPECT_RATIO = 1800 / 964;

// Deve bater com "imageWidth" do plugin expo-splash-screen no app.json.
// O Android 12+ recorta o ícone da splash nativa em um círculo de 192dp,
// por isso a splash nativa não pode ser maior; esta tela assume a partir dela
// no mesmo tamanho (sem salto visual) e amplia a logo.
const NATIVE_SPLASH_LOGO_WIDTH = 172;

export default function Splash() {
  const { width: screenWidth } = useWindowDimensions();
  const logoWidth = Math.min(screenWidth * 0.8, 420);
  const scale = useRef(new Animated.Value(NATIVE_SPLASH_LOGO_WIDTH / logoWidth)).current;

  useEffect(() => {
    Animated.timing(scale, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [scale]);

  return (
    <View style={styles.container} onLayout={() => SplashScreen.hideAsync().catch(() => {})}>
      <Animated.Image
        source={LOGO}
        style={{
          width: logoWidth,
          height: logoWidth / LOGO_ASPECT_RATIO,
          transform: [{ scale }],
        }}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
