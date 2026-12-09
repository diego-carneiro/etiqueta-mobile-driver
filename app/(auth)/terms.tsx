import TermsOfUseAndPrivacy from "@/components/termsOfUseAndPrivacy";
import { useRouter } from "expo-router";

/** Termos de uso abertos pelo cadastro (antes de existir sessão). */
export default function AuthTermsScreen() {
  const router = useRouter();
  return (
    <TermsOfUseAndPrivacy
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/(auth)/register"))}
    />
  );
}
