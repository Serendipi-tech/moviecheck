// Unica fonte di verità per i colori: letta sia da tailwind.config.js (NativeWind)
// sia da colors.ts (per i props che non accettano className, es. tabBarActiveTintColor).
module.exports = {
  // superfici
  background: "#0B0B10",
  surface: "#16161D",
  surfaceAlt: "#1F1F29",
  border: "#2A2A35",

  // testo
  text: "#F5F5F7",
  muted: "#8A8A93",

  // marchio
  primary: "#E63946",

  // Azioni distruttive. Oggi coincide con primary, ed è voluto: serve il TOKEN
  // separato perché "elimina" non segua il marchio se un giorno cambia colore.
  danger: "#E63946",

  // stati
  disabled: "#2A2A35",
  textDisabled: "#5C5C66",

  // Sfondo dei poster mancanti: TMDB non ha l'immagine per tutti i titoli
  placeholder: "#22222C",
  // Velo sopra i backdrop, perché il testo resti leggibile sull'immagine
  overlay: "rgba(11, 11, 16, 0.72)",
};
