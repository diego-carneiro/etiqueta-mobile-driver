import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Logo, ScreenTitle } from '@/components/ui';
import { Colors, Fonts } from '@/src/constants/Styles';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Ops!' }} />
      <View style={styles.container}>
        <Logo width={180} />
        <ScreenTitle size={22} style={styles.title}>Esta tela não existe</ScreenTitle>
        <Link href="/(tabs)/home" style={styles.link}>
          <Text style={styles.linkText}>Voltar para o início</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: Colors.background,
  },
  title: {
    marginTop: 24,
    textAlign: 'center',
  },
  link: {
    marginTop: 16,
    paddingVertical: 16,
  },
  linkText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.primary,
  },
});
