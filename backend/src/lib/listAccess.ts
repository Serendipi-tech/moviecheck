import { prisma } from "./prisma";
import type { List } from "../../generated/prisma/client";

/**
 * "Mio" si sdoppia in due concetti (amici-liste-condivise.md §4): accesso in
 * lettura/scrittura sui contenuti (proprietario O membro) e proprietà esclusiva
 * (solo il proprietario — rinomina, elimina, gestisce i membri). Questo helper
 * copre solo il primo: il secondo resta `{ id, userId }`, invariato ovunque già lo era.
 */
export function listAccessWhere(userId: string) {
  return { OR: [{ userId }, { members: { some: { userId } } }] };
}

/**
 * Terzo caso, più largo di "mia": una lista di un amico, non privata, la posso
 * vedere anche senza esserne membro — è la pagina "liste di un amico". `null`
 * se la lista non esiste o nessuna delle tre condizioni (proprietario, membro,
 * pubblica-e-amico) vale: un 404, non un errore di permesso da distinguere.
 */
export async function findViewableList(listId: string, viewerId: string): Promise<List | null> {
  const list = await prisma.list.findUnique({ where: { id: listId } });
  if (!list) return null;
  if (list.userId === viewerId) return list;

  const isMember = await prisma.listMember.findUnique({
    where: { listId_userId: { listId, userId: viewerId } },
  });
  if (isMember) return list;
  if (list.isPrivate) return null;

  const friendship = await prisma.friendship.findFirst({
    where: {
      status: "ACCEPTED",
      OR: [
        { requesterId: viewerId, addresseeId: list.userId },
        { requesterId: list.userId, addresseeId: viewerId },
      ],
    },
  });
  return friendship ? list : null;
}
