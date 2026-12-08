import { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "../atoms/Button";
import { Logo } from "../atoms/Logo";
import { FormField } from "../molecules/FormField";

type SignupFormProps = {
  onSubmit: (email: string, username: string, password: string, displayName: string) => Promise<void>;
  onNavigateToLogin: () => void;
};

export function SignupForm({ onSubmit, onNavigateToLogin }: SignupFormProps) {
  const { t } = useTranslation();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      // Spazi iniziali/finali capitano spesso da tastiera (autocorrect, copia-incolla):
      // non sulla password, dove potrebbero essere voluti ed è l'utente a deciderlo.
      await onSubmit(email.trim(), username.trim(), password, displayName.trim());
    } catch (err) {
      // Il backend distingue "username non valido" da "già in uso" da "email già
      // registrata": mostrare il messaggio reale invece di uno generico per tutti.
      setError(err instanceof Error ? err.message : t("auth.signup.error"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="flex-1 gap-4 bg-background p-6">
      <View className="items-center gap-2 pb-1">
        <Logo width={140} />
        <Text className="text-screen font-bold text-text">{t("auth.signup.title")}</Text>
      </View>
      <FormField label={t("auth.signup.nameLabel")} value={displayName} onChangeText={setDisplayName} />
      <FormField
        label={t("auth.signup.emailLabel")}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <FormField
        label={t("auth.signup.usernameLabel")}
        value={username}
        onChangeText={(text) => setUsername(text.toLowerCase())}
        autoCapitalize="none"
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
