import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Icon } from "../atoms/Icon";
import { FilterChipPill } from "./FilterChipPill";
import { colors } from "../../theme/colors";
import type { FilterChip } from "../../utils/hooks/useActiveFilterChips";

type ActiveFilterChipsProps = {
  chips: FilterChip[];
  onRemove: (key: string) => void;
};

// Altezza di circa due righe di chip: oltre, la riga si comprime dietro un accordion.
const COLLAPSED_HEIGHT = 76;

/** Riga di pillole rimovibili: riceve chip già pronte da useActiveFilterChips, niente trasformazioni qui. */
export function ActiveFilterChips({ chips, onRemove }: ActiveFilterChipsProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);

  if (chips.length === 0) return null;

  const needsAccordion = contentHeight > COLLAPSED_HEIGHT;

  return (
    <View>
      <View style={!expanded && needsAccordion ? { maxHeight: COLLAPSED_HEIGHT, overflow: "hidden" } : undefined}>
        <View
          className="flex-row flex-wrap gap-2"
          onLayout={(event) => setContentHeight(event.nativeEvent.layout.height)}
        >
          {chips.map((chip) => (
            <FilterChipPill key={chip.key} chip={chip} onRemove={onRemove} />
          ))}
        </View>
      </View>
      {needsAccordion && (
        <Pressable onPress={() => setExpanded((current) => !current)} className="flex-row items-center gap-1 pt-1">
          <Text className="text-caption text-muted">
            {expanded ? t("filters.collapseChips") : t("filters.expandChips")}
          </Text>
          <Icon name={expanded ? "chevron-up" : "chevron-down"} size={14} color={colors.muted} />
        </Pressable>
      )}
    </View>
  );
}
