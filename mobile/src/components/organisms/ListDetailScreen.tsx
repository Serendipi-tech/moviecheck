import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useListMedia } from "../../utils/hooks/useListMedia";

type ListDetailScreenProps = {
  listId: string;
};

// Scheletro del contratto di Fase 0: l'agente "Liste" lo sostituisce con MediaGrid.
export function ListDetailScreen({ listId }: ListDetailScreenProps) {
  const { t } = useTranslation();
  const { items, loading } = useListMedia(listId);

  return (
    <View className="flex-1 bg-background p-4">
      <Text className="text-muted">
        {loading ? t("common.loading") : `${items.length}`}
      </Text>
    </View>
  );
}
