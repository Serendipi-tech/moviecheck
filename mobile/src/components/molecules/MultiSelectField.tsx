import { useEffect, useState, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomSheet } from "../atoms/BottomSheet";
import { Icon } from "../atoms/Icon";
import { Button } from "../atoms/Button";
import { TextField } from "../atoms/TextField";
import { colors } from "../../theme/colors";

type MultiSelectOption = { id: string | number; label: string; leading?: ReactNode };

type MultiSelectFieldProps = {
  label: string;
  placeholder: string;
  options: MultiSelectOption[];
  selected: (string | number)[];
  onChange: (selected: (string | number)[]) => void;
  /** Se presenti, questi id appaiono per primi sotto un'intestazione "più comuni". */
  commonIds?: (string | number)[];
};

/**
 * Campo compatto che apre una sheet a schermo intero con ricerca e multiselezione —
 * sostituisce il filtro-a-pillole inline (troppe opzioni, es. 251 paesi, non ci stanno
 * in una riga). Dentro FilterPanel ce ne sono 4 insieme (generi, piattaforme, lingua,
 * paese): senza il montaggio ritardato della sheet, FilterPanel si porta dietro 4
 * BottomSheetModal sempre attive anche prima di aprirne una.
 */
export function MultiSelectField({ label, placeholder, options, selected, onChange, commonIds }: MultiSelectFieldProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  useEffect(() => {
    if (isOpen) setHasOpened(true);
  }, [isOpen]);

  const summary =
    selected.length === 0
      ? placeholder
      : selected.length === 1
        ? options.find((option) => option.id === selected[0])?.label ?? placeholder
        : t("filters.selectedCount", { count: selected.length });

  return (
    <View className="gap-2">
      <Text className="text-caption font-medium text-muted">{label}</Text>
      <Pressable
        onPress={() => setIsOpen(true)}
        className="flex-row items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
      >
        <Text className={`text-card ${selected.length === 0 ? "text-muted" : "text-text"}`} numberOfLines={1}>
          {summary}
        </Text>
        <Icon name="chevron-down" size={18} color={colors.muted} />
      </Pressable>

      {hasOpened ? (
        <MultiSelectSheet
          label={label}
          placeholder={placeholder}
          options={options}
          selected={selected}
          onChange={onChange}
          commonIds={commonIds}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
        />
      ) : null}
    </View>
  );
}

type MultiSelectSheetProps = MultiSelectFieldProps & { isOpen: boolean; onClose: () => void };

function MultiSelectSheet({
  label,
  placeholder,
  options,
  selected,
  onChange,
  commonIds,
  isOpen,
  onClose,
}: MultiSelectSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();
  const filteredOptions =
    normalizedQuery.length === 0
      ? options
      : options.filter((option) => option.label.toLowerCase().includes(normalizedQuery));

  const toggleOption = (id: string | number) => {
    const isSelected = selected.includes(id);
    onChange(isSelected ? selected.filter((value) => value !== id) : [...selected, id]);
  };

  // "Più comuni" per prime, nell'ordine dato da commonIds; il resto sotto, ordine invariato.
  const commonOptions = (commonIds ?? [])
    .map((id) => filteredOptions.find((option) => option.id === id))
    .filter((option): option is MultiSelectOption => Boolean(option));
  const commonIdSet = new Set(commonOptions.map((option) => option.id));
  const restOptions = commonIds ? filteredOptions.filter((option) => !commonIdSet.has(option.id)) : filteredOptions;

  const renderOption = (option: MultiSelectOption) => {
    const isSelected = selected.includes(option.id);
    return (
      <Pressable
        key={option.id}
        onPress={() => toggleOption(option.id)}
        className="flex-row items-center gap-3 rounded-xl px-2 py-3 active:opacity-70"
      >
        {option.leading}
        <Text className="flex-1 text-card text-text">{option.label}</Text>
        {isSelected ? <Icon name="checkmark-circle" color={colors.primary} /> : null}
      </Pressable>
    );
  };

  return (
    <BottomSheet visible={isOpen} onClose={onClose}>
      <View className="flex-1 gap-4 bg-background px-screen pt-2" style={{ paddingBottom: insets.bottom + 16 }}>
        <View className="flex-row items-center justify-between">
          <Text className="text-screen font-bold text-text">{label}</Text>
          <Button label={t("common.close")} variant="ghost" onPress={onClose} />
        </View>

        <View className="flex-row items-center gap-2">
          <Icon name="search-outline" color={colors.muted} />
          <View className="flex-1">
            <TextField value={query} onChangeText={setQuery} placeholder={placeholder} />
          </View>
        </View>

        <BottomSheetScrollView style={{ flex: 1 }}>
          {commonOptions.length > 0 && (
            <>
              <Text className="px-2 pb-1 pt-2 text-caption font-semibold text-muted">
                {t("filters.commonOptions")}
              </Text>
              {commonOptions.map(renderOption)}
              <View className="my-2 h-px bg-border" />
            </>
          )}
          {restOptions.map(renderOption)}
        </BottomSheetScrollView>

        {selected.length > 0 ? (
          <Button label={t("filters.reset")} variant="ghost" onPress={() => onChange([])} />
        ) : null}
      </View>
    </BottomSheet>
  );
}
