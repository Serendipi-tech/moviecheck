import { useEffect, useRef, type ReactNode } from "react";
import { BottomSheetModal, BottomSheetBackdrop, type BottomSheetBackdropProps } from "@gorhom/bottom-sheet";
import { colors } from "../../theme/colors";

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

const renderBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} pressBehavior="close" />
);

/**
 * Sheet vera, non una modale a tutto schermo: si trascina verso il basso per
 * chiuderla, e il gesto si attiva solo quando lo scroll interno è già in cima
 * (comportamento di BottomSheetScrollView, non nostro). `visible`/`onClose`
 * restano l'interfaccia esterna, uguale a prima: chi la usa non cambia nulla.
 */
export function BottomSheet({ visible, onClose, children }: BottomSheetProps) {
  const sheetRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    if (visible) sheetRef.current?.present();
    else sheetRef.current?.dismiss();
  }, [visible]);

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={["92%"]}
      enableDynamicSizing={false}
      onDismiss={onClose}
      backgroundStyle={{ backgroundColor: colors.background }}
      handleIndicatorStyle={{ backgroundColor: colors.border }}
      backdropComponent={renderBackdrop}
    >
      {children}
    </BottomSheetModal>
  );
}
