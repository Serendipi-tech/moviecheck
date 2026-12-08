import { useState, type ReactElement } from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { MediaCard } from "../molecules/MediaCard";
import { LoadingIndicator } from "../atoms/LoadingIndicator";
import { Button } from "../atoms/Button";
import {
  GRID_COLUMN_GAP,
  GRID_HORIZONTAL_PADDING,
  GRID_ROW_GAP,
  useMediaCardMetrics,
} from "../../utils/hooks/useMediaCardMetrics";
import { colors } from "../../theme/colors";
import type { MediaSummary, MediaType } from "../../types/domain";

type MediaGridProps = {
  items: MediaSummary[];
  loading: boolean;
  emptyLabel: string;
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
  onToggleFavorite: (tmdbId: number, mediaType: MediaType) => void;
  /** Il valore attuale lo decide MediaCard (legge la cache live, non `item`, che è una fotografia). */
  onToggleWatched: (tmdbId: number, mediaType: MediaType, nextWatched: boolean) => void;
  /** Solo Scopri pagina (i dati TMDB sono molti di più dei 20 di una pagina): Preferiti e Liste no. */
  onLoadMore?: () => void;
  hasMore?: boolean;
  loadingMore?: boolean;
  /** Swipe dall'alto per ricaricare: assente solo se la schermata non ha nulla da aggiornare. */
  onRefresh?: () => Promise<unknown>;
  /** Solo Preferiti e Liste (elenchi misti film/serie): in Scopri è ridondante. */
  showMediaTypeBadge?: boolean;
  /** Contenuto sopra la griglia (es. foto+nome nella modale persona): evita
   * di annidare questa FlatList in uno ScrollView esterno solo per un header. */
  header?: ReactElement;
};

/**
 * Griglia a 2 colonne condivisa da Scopri, Preferiti e Lista: evita di
 * riscrivere la stessa FlatList tre volte.
 *
 * Celle di altezza nota e dichiarata (getItemLayout) invece che misurata: con
 * `numColumns` la doc di FlatList chiede celle tutte uguali, e finché le card si
 * dimensionavano sul proprio contenuto la virtualizzazione tirava a indovinare
 * gli offset — da lì le celle schiacciate e lo scroll a vuoto quando la lista
 * cresceva. Ora l'altezza arriva da useMediaCardMetrics, che la calcola una
 * volta per tutte, e la lista non deve più misurare nulla.
 */
export function MediaGrid({
  items,
  loading,
  emptyLabel,
  onSelectMedia,
  onToggleFavorite,
  onToggleWatched,
  onLoadMore,
  hasMore = false,
  loadingMore = false,
  onRefresh,
  showMediaTypeBadge = false,
  header,
}: MediaGridProps) {
  const { t } = useTranslation();
  const { cardWidth, rowHeight } = useMediaCardMetrics();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!onRefresh) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <LoadingIndicator />
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => `${item.mediaType}-${item.tmdbId}`}
      numColumns={2}
      // Con numColumns l'indice qui è quello della RIGA, non del singolo titolo
      // (FlatList.js: getItemCount = ceil(length / numColumns)).
      getItemLayout={(_, index) => ({ length: rowHeight, offset: rowHeight * index, index })}
      contentContainerStyle={{ paddingHorizontal: GRID_HORIZONTAL_PADDING, paddingBottom: GRID_HORIZONTAL_PADDING }}
      // Lo spazio fra le righe come margine della riga, non come `gap` del
      // contenitore: così rientra nell'altezza della cella e getItemLayout resta vero.
      columnWrapperStyle={{ gap: GRID_COLUMN_GAP, marginBottom: GRID_ROW_GAP }}
      ListHeaderComponent={header}
      ListEmptyComponent={<Text className="text-body text-muted">{emptyLabel}</Text>}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        ) : undefined
      }
      ListFooterComponent={
        loadingMore ? (
          <View style={{ paddingVertical: 16 }}>
            <LoadingIndicator />
          </View>
        ) : hasMore && onLoadMore ? (
          <Button label={t("discover.loadMore")} variant="ghost" onPress={onLoadMore} />
        ) : undefined
      }
      renderItem={({ item }) => (
        // Larghezza fissa invece di flex-1: l'ultima card di una riga dispari
        // resta della misura delle altre senza doverlo calcolare caso per caso.
        <View style={{ width: cardWidth }}>
          <MediaCard
            media={item}
            onPress={() => onSelectMedia(item.tmdbId, item.mediaType)}
            onToggleFavorite={() => onToggleFavorite(item.tmdbId, item.mediaType)}
            onToggleWatched={(nextWatched) => onToggleWatched(item.tmdbId, item.mediaType, nextWatched)}
            showMediaTypeBadge={showMediaTypeBadge}
          />
        </View>
      )}
    />
  );
}
