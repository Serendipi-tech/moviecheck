/**
 * "Mio" si sdoppia in due concetti (amici-liste-condivise.md §4): accesso in
 * lettura/scrittura sui contenuti (proprietario O membro) e proprietà esclusiva
 * (solo il proprietario — rinomina, elimina, gestisce i membri). Questo helper
 * copre solo il primo: il secondo resta `{ id, userId }`, invariato ovunque già lo era.
 */
export function listAccessWhere(userId: string) {
  return { OR: [{ userId }, { members: { some: { userId } } }] };
}
