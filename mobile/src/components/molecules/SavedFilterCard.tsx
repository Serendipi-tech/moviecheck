import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Icon } from "../atoms/Icon";
import { colors } from "../../theme/colors";
import type { MediaType, SavedFilter } from "../../types/domain";

type SavedFilterCardProps = {
  filter: SavedFilter;
  onApply: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

// Solo i conteggi, non i nomi risolti (generi/piattaforme): restano leggibili
// in una riga compatta senza scaricare i cataloghi per ogni card della lista.
function summarize(params: Record<string, unknown>, t: ReturnType<typeof useTranslation>["t"]): string {
  const parts: string[] = [];
  if (Array.isArray(params.genreIds) && params.genreIds.length > 0) {
    parts.push(t("savedFilters.summaryGenres", { count: params.genreIds.length }));
  }
  if (Array.isArray(params.watchProviderIds) && params.watchProviderIds.length > 0) {
    parts.push(t("savedFilters.summaryPlatforms", { count: params.watchProviderIds.length }));
  }
  if (typeof params.yearFrom === "number" || typeof params.yearTo === "number") {
    parts.push(`${params.yearFrom ?? ""}–${params.yearTo ?? ""}`);
  }
  if (params.onlyUnwatched === true) parts.push(t("filters.onlyUnwatched"));
  return parts.join(" · ");
}

/** Scheda compatta: nome + tipo + un riassunto breve, consultabile senza aprire nulla. */
export function SavedFilterCard({ filter, onApply, onEdit, onDelete }: SavedFilterCardProps) {
  const { t } = useTranslation();
  const mediaType = (filter.params as { mediaType?: MediaType }).mediaType;
  const summary = summarize(filter.params, t);

  return (
    <View className="flex-row items-center gap-2 rounded-xl bg-surface p-3">
      <Pressable onPress={onApply} className="flex-1 flex-row items-center gap-2 active:opacity-70">
        <Icon name={mediaType === "TV" ? "tv-outline" : "film-outline"} size={18} color={colors.muted} />
        <View className="flex-1 gap-0.5">
          <Text className="text-card font-medium text-text" numberOfLines={1}>
            {filter.name}
          </Text>
          {summary ? (
            <Text className="text-caption text-muted" numberOfLines={1}>
              {summary}
            </Text>
          ) : null}
        </View>
      </Pressable>
      <Pressable onPress={onEdit} hitSlop={8} className="active:opacity-60">
        <Icon name="pencil" size={18} color={colors.muted} />
      </Pressable>
      <Pressable onPress={onDelete} hitSlop={8} className="active:opacity-60">
        <Icon name="trash-outline" size={18} color={colors.muted} />
      </Pressable>
    </View>
  );
}
