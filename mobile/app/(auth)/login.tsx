import { router } from "expo-router";
import { LoginForm } from "../../src/components/organisms/LoginForm";
import { useAuth } from "../../src/utils/hooks/useAuth";

export default function Login() {
  const { login } = useAuth();

  return (
    <LoginForm
      onSubmit={async (email, password) => {
        await login(email, password);
        router.replace("/(tabs)/discover");
      }}
      onNavigateToSignup={() => router.push("/(auth)/signup")}
    />
  );
}
