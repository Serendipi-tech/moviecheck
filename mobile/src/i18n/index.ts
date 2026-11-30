import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import it from "./locales/it.json";

// Un solo locale per ora (it): aggiungere altre lingue significa solo
// creare un nuovo file in locales/ e registrarlo qui in resources.
i18n.use(initReactI18next).init({
  resources: { it: { translation: it } },
  lng: "it",
  fallbackLng: "it",
  interpolation: { escapeValue: false },
});

export default i18n;
