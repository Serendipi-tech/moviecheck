import { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "../atoms/Button";
import { FormField } from "../molecules/FormField";

type SignupFormProps = {
  onSubmit: (email: string, password: string, displayName: string) => Promise<void>;
  onNavigateToLogin: () => void;
};

export function SignupForm({ onSubmit, onNavigateToLogin }: SignupFormProps) {
  const { t } = useTranslation();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(email, password, displayName);
    } catch {
      setError(t("auth.signup.error"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="flex-1 gap-4 bg-background p-6">
      <Text className="text-screen font-bold text-text">{t("auth.signup.title")}</Text>
      <FormField label={t("auth.signup.nameLabel")} value={displayName} onChangeText={setDisplayName} />
      <FormField
        label={t("auth.signup.emailLabel")}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <FormField label={t("auth.signup.passwordLabel")} value={password} onChangeText={setPassword} secureTextEntry />
      {error ? <Text className="text-body text-primary">{error}</Text> : null}
      <Button
        label={submitting ? t("auth.signup.submitting") : t("auth.signup.submit")}
        onPress={handleSubmit}
        disabled={submitting}
      />
      <Button label={t("auth.signup.switchToLogin")} variant="ghost" onPress={onNavigateToLogin} />
    </View>
  );
}
