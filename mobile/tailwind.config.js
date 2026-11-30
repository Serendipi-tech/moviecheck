const colors = require("./src/theme/palette");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  // "class" invece di "media": il tema scuro è forzato da noi, non segue il sistema
  darkMode: "class",
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors,
      // Scala tipografica semantica: i componenti usano il RUOLO del testo,
      // non una misura. Senza, ogni schermata sceglie la sua e si vede.
      fontSize: {
        display: ["28px", "34px"], // titolo di un contenuto (dettaglio)
        screen: ["24px", "30px"], // titolo di schermata ("Scopri")
        section: ["18px", "24px"], // titolo di sezione / accordion
        card: ["15px", "20px"], // titolo dentro una card
        body: ["14px", "20px"], // testo corrente, trame
        caption: ["12px", "16px"], // metadati: anno, tipo, ruolo
      },
      spacing: {
        screen: "16px", // margine laterale di una schermata
      },
    },
  },
  plugins: [],
};
