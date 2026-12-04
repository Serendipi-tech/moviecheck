import { PixelRatio, useWindowDimensions } from "react-native";

// Devono combaciare con gli stili applicati in MediaGrid: se cambiano lì senza
// aggiornarli qui, getItemLayout dichiara posizioni che non esistono e la
// virtualizzazione torna a sbagliare.
export const GRID_HORIZONTAL_PADDING = 16;
export const GRID_COLUMN_GAP = 12;
export const GRID_ROW_GAP = 12;

const CARD_PADDING = 8; // p-2 sulla card
const POSTER_HEIGHT_RATIO = 3 / 2; // poster TMDB, proporzioni 2:3

// Blocchi sotto il poster che NON scalano col font di sistema: icone azione (24),
// riga piattaforme (20), 5 gap da 8 fra i blocchi, padding verticale (8+8),
// padding verticale del badge voto (4+4).
const CARD_FIXED_HEIGHT = 24 + 20 + 40 + 16 + 8;
// Quelli che scalano: titolo (20), testo del badge voto (16), riga durata/stagioni (16).
const CARD_SCALABLE_HEIGHT = 20 + 16 + 16;

/**
 * Misure della card della griglia: le applica MediaCard, le dichiara MediaGrid
 * in getItemLayout. Un posto solo perché devono per forza coincidere.
 *
 * `numColumns` richiede celle tutte della stessa altezza — sta scritto nella doc
 * di FlatList: "Items should all be the same height - masonry layouts are not
 * supported". Con card di altezza variabile (trama e piattaforme ci sono solo per
 * alcuni titoli) la virtualizzazione stimava gli offset, e appena la lista
 * cresceva le stime sbagliate davano celle schiacciate e scroll a vuoto.
 */
export function useMediaCardMetrics() {
  const { width } = useWindowDimensions();
  const fontScale = PixelRatio.getFontScale();

  const cardWidth = Math.floor((width - GRID_HORIZONTAL_PADDING * 2 - GRID_COLUMN_GAP) / 2);
  const posterHeight = Math.round((cardWidth - CARD_PADDING * 2) * POSTER_HEIGHT_RATIO);
  const infoRowHeight = Math.round(16 * fontScale);
  // Riservata anche quando RatingBadge non c'è (restituisce null senza voto):
  // senza, la riga sarebbe 8px più bassa e la riga sotto si sposterebbe.
  const metaRowHeight = 8 + Math.round(16 * fontScale);
  const cardHeight = posterHeight + CARD_FIXED_HEIGHT + Math.round(CARD_SCALABLE_HEIGHT * fontScale);

  return {
    cardWidth,
    cardHeight,
    posterHeight,
    infoRowHeight,
    metaRowHeight,
    /** Altezza della card più lo spazio fra le righe: è il passo di getItemLayout. */
    rowHeight: cardHeight + GRID_ROW_GAP,
  };
}
