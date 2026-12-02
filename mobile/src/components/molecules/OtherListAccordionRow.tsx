import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Icon } from "../atoms/Icon";
import { MediaPickRow } from "./MediaPickRow";
import { colors } from "../../theme/colors";
import { useListMedia } from "../../utils/hooks/useListMedia";
import type { ListSummary, MediaSummary } from "../../types/domain";

type OtherListAccordionRowProps = {
  list: ListSummary;
  isInCurrentList: (media: MediaSummary) => boolean;
  onToggleItem: (media: MediaSummary) => void;
};

/**
 * Una lista altrui dentro l'accordion "Dalle tue altre liste": il contenuto si
 * carica solo quando viene aperta (useListMedia salta la query a listId vuoto),
 * per restare leggera quando l'utente ne ha molte.
 */
export function OtherListAccordionRow({ list, isInCurrentList, onToggleItem }: OtherListAccordionRowProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { items, loading } = useListMedia(open ? list.id : "");

  return (
    <View className="gap-1">
      <Pressable onPress={() => setOpen((current) => !current)} className="flex-row items-center justify-between py-2 active:opacity-70">
        <Text className="flex-1 text-card text-text" numberOfLines={1}>
          {list.name} · {t("lists.itemCount", { count: list.itemCount })}
        </Text>
        <Icon name={open ? "chevron-down" : "chevron-forward"} size={18} color={colors.muted} />
      </Pressable>
      {open ? (
        loading ? (
          <Text className="px-2 pb-2 text-body text-muted">{t("common.loading")}</Text>
        ) : items.length === 0 ? (
          <Text className="px-2 pb-2 text-body text-muted">{t("listDetail.empty")}</Text>
        ) : (
          <View className="pl-2">
            {items.map((media) => (
              <MediaPickRow
                key={`${media.mediaType}-${media.tmdbId}`}
                media={media}
                inList={isInCurrentList(media)}
                onToggle={() => onToggleItem(media)}
              />
            ))}
          </View>
        )
      ) : null}
    </View>
  );
}
