import { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "../atoms/Button";
import { Logo } from "../atoms/Logo";
import { FormField } from "../molecules/FormField";

type LoginFormProps = {
  onSubmit: (email: string, password: string) => Promise<void>;
  onNavigateToSignup: () => void;
};

export function LoginForm({ onSubmit, onNavigateToSignup }: LoginFormProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(email, password);
    } catch {
      setError(t("auth.login.error"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="flex-1 gap-4 bg-background p-6">
      <View className="items-center gap-3 pb-2">
        <Logo />
        <Text className="text-screen font-bold text-text">{t("auth.login.title")}</Text>
      </View>
      <FormField
        label={t("auth.login.emailLabel")}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <FormField label={t("auth.login.passwordLabel")} value={password} onChangeText={setPassword} secureTextEntry />
      {error ? <Text className="text-body text-primary">{error}</Text> : null}
      <Button
        label={submitting ? t("auth.login.submitting") : t("auth.login.submit")}
        onPress={handleSubmit}
        disabled={submitting}
      />
      <Button label={t("auth.login.switchToSignup")} variant="ghost" onPress={onNavigateToSignup} />
    </View>
  );
}
