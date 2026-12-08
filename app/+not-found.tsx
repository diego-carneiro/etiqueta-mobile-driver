import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Logo, Title } from '@/components/ui';
import { Colors, Fonts, LogoSizes, Spacing } from '@/src/constants/Styles';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Ops!' }} />
      <View style={styles.container}>
        <Logo variant="isotipo" width={LogoSizes.isotipoEmpty} />
        <Title center style={styles.title}>Esta tela não existe</Title>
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
    padding: Spacing.lg,
    backgroundColor: Colors.background,
  },
  title: {
    marginTop: Spacing.lg,
    fontSize: 22,
  },
  link: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.md,
  },
  linkText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.primary,
  },
});
