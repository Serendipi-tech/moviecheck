import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomSheet } from "../atoms/BottomSheet";
import { Icon } from "../atoms/Icon";
import { Button } from "../atoms/Button";
import { TextField } from "../atoms/TextField";
import { AccordionSection } from "../molecules/AccordionSection";
import { MediaPickRow } from "../molecules/MediaPickRow";
import { OtherListAccordionRow } from "../molecules/OtherListAccordionRow";
import { colors } from "../../theme/colors";
import { useLists } from "../../utils/hooks/useLists";
import { useListMedia } from "../../utils/hooks/useListMedia";
import { useSearchMulti } from "../../utils/hooks/useSearchMulti";
import { useFavorites } from "../../utils/hooks/useFavorites";
import type { MediaSummary } from "../../types/domain";

type AddMediaToListSheetProps = {
  visible: boolean;
  onClose: () => void;
  listId: string;
};

/**
 * Sheet per popolare una lista da tre fonti — ricerca, preferiti, altre liste —
 * tenute compatte in accordion (contratto: "prendiamo poco spazio").
 */
export function AddMediaToListSheet({ visible, onClose, listId }: AddMediaToListSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");

  const { lists, addItemToList, removeItemFromList } = useLists();
  const { items: currentItems } = useListMedia(listId);
  const { results: searchResults, loading: searching } = useSearchMulti(query);
  const { favorites } = useFavorites();

  // Chiave mediaType-tmdbId: serve a sapere, per ogni riga mostrata (da qualunque
  // fonte), se è già dentro la lista che stiamo popolando.
  const existingKeys = useMemo(
    () => new Set(currentItems.map((item) => `${item.mediaType}-${item.tmdbId}`)),
    [currentItems],
  );
  const isInCurrentList = (media: MediaSummary) => existingKeys.has(`${media.mediaType}-${media.tmdbId}`);

  const handleToggle = (media: MediaSummary) => {
    const mutate = isInCurrentList(media) ? removeItemFromList : addItemToList;
    mutate(listId, media.tmdbId, media.mediaType);
  };

  const otherLists = lists.filter((list) => list.id !== listId);

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View className="flex-1 gap-4 bg-background px-screen pt-2" style={{ paddingBottom: insets.bottom + 16 }}>
        <View className="flex-row items-center justify-between">
          <Text className="text-screen font-bold text-text">{t("listDetail.addMedia.title")}</Text>
          <Button label={t("common.close")} variant="ghost" onPress={onClose} />
        </View>

        <View className="flex-row items-center gap-2">
          <Icon name="search-outline" color={colors.muted} />
          <View className="flex-1">
            <TextField value={query} onChangeText={setQuery} placeholder={t("search.placeholder")} />
          </View>
        </View>

        <BottomSheetScrollView style={{ flex: 1 }}>
          {query.trim().length > 0 ? (
            <View className="gap-1 pb-2">
              {searching ? (
                <Text className="text-body text-muted">{t("common.loading")}</Text>
              ) : searchResults.length === 0 ? (
                <Text className="text-body text-muted">{t("search.empty")}</Text>
              ) : (
                searchResults.map((media) => (
                  <MediaPickRow
                    key={`${media.mediaType}-${media.tmdbId}`}
                    media={media}
                    inList={isInCurrentList(media)}
                    onToggle={() => handleToggle(media)}
                  />
                ))
              )}
            </View>
          ) : null}

          <AccordionSection title={t("listDetail.addMedia.favorites")}>
            {favorites.length === 0 ? (
              <Text className="px-2 pb-2 text-body text-muted">{t("listDetail.addMedia.favoritesEmpty")}</Text>
            ) : (
              favorites.map((media) => (
                <MediaPickRow
                  key={`${media.mediaType}-${media.tmdbId}`}
                  media={media}
                  inList={isInCurrentList(media)}
                  onToggle={() => handleToggle(media)}
                />
              ))
            )}
          </AccordionSection>

          <AccordionSection title={t("listDetail.addMedia.otherLists")}>
            {otherLists.length === 0 ? (
              <Text className="px-2 pb-2 text-body text-muted">{t("listDetail.addMedia.otherListsEmpty")}</Text>
            ) : (
              otherLists.map((list) => (
                <OtherListAccordionRow
                  key={list.id}
                  list={list}
                  isInCurrentList={isInCurrentList}
                  onToggleItem={handleToggle}
                />
              ))
            )}
          </AccordionSection>
        </BottomSheetScrollView>
      </View>
    </BottomSheet>
  );
}
