import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useWindowDimensions } from "react-native";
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
 *
 * `BottomSheetModal` montata fin dal primo render (prima di un qualunque tocco)
 * non si apre mai: confermato da una review diretta del codice sorgente della
 * libreria, il montaggio vero avviene dentro una requestAnimationFrame interna
 * a `.present()`, e qualcosa in quel percorso non scatta se l'istanza esiste già
 * da prima che l'utente interagisca. Il gate `hasOpened` qui dentro — non montare
 * affatto `BottomSheetModal` finché non viene chiesta la prima apertura reale —
 * risolve, ed essendo qui dentro vale per ogni sheet dell'app senza doverlo
 * ripetere in ognuna.
 */
export function BottomSheet({ visible, onClose, children }: BottomSheetProps) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const { height } = useWindowDimensions();
  // Punto fisso in pixel invece di una percentuale: una percentuale va misurata contro
  // il contenitore, un pixel no — tiene fuori un'altra possibile fonte di misurazioni mancate.
  const snapPoints = useMemo(() => [Math.round(height * 0.92)], [height]);
  const [hasOpened, setHasOpened] = useState(false);

  useEffect(() => {
    if (visible) setHasOpened(true);
  }, [visible]);

  useEffect(() => {
    if (!hasOpened) return;
    if (visible) sheetRef.current?.present();
    else sheetRef.current?.dismiss();
  }, [visible, hasOpened]);

  if (!hasOpened) return null;

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints}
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
