import { useState } from "react";
import { Text, View, type LayoutChangeEvent } from "react-native";
import MultiSlider from "@ptomasroos/react-native-multi-slider";
import { colors } from "../../theme/colors";

type RangeFieldProps = {
  label: string;
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
};

/** Slider a doppio grip: l'intervallo si vede e si trascina, non due caselle numeriche da digitare. */
export function RangeField({ label, min, max, value, onChange }: RangeFieldProps) {
  const [trackWidth, setTrackWidth] = useState(0);

  const handleLayout = (event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  };

  return (
    <View className="gap-1">
      <View className="flex-row items-center justify-between">
        <Text className="text-body font-medium text-muted">{label}</Text>
        <Text className="text-body text-text">
          {value[0]} – {value[1]}
        </Text>
      </View>
      <View onLayout={handleLayout} className="items-center">
        {trackWidth > 0 && (
          <MultiSlider
            values={value}
            min={min}
            max={max}
            step={1}
            sliderLength={trackWidth - 20}
            onValuesChangeFinish={([from, to]: number[]) => onChange([from, to])}
            selectedStyle={{ backgroundColor: colors.primary }}
            unselectedStyle={{ backgroundColor: colors.border }}
            markerStyle={{ backgroundColor: colors.text, height: 20, width: 20 }}
            trackStyle={{ height: 4, borderRadius: 2 }}
          />
        )}
      </View>
    </View>
  );
}
