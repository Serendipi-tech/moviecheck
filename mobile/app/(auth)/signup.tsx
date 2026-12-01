import { router } from "expo-router";
import { SignupForm } from "../../src/components/organisms/SignupForm";
import { useAuth } from "../../src/utils/hooks/useAuth";

export default function Signup() {
  const { signup } = useAuth();

  return (
    <SignupForm
      onSubmit={async (email, username, password, displayName) => {
        await signup(email, username, password, displayName);
        router.replace("/(tabs)/discover");
      }}
      onNavigateToLogin={() => router.back()}
    />
  );
}
