import { useQuery } from "@apollo/client/react";
import { PERSON_DETAILS } from "../../gql_crud/discover/personDetails.queries";
import type { PersonDetail } from "../../types/domain";

/** Filmografia di una persona, per la modale aperta da cast/regista. `null` finché chiusa. */
export function usePersonDetails(personId: number | null) {
  const { data, loading } = useQuery<{ personDetails: PersonDetail | null }>(PERSON_DETAILS, {
    variables: { personId: personId ?? 0 },
    skip: personId === null,
  });

  return {
    person: data?.personDetails ?? null,
    loading,
  };
}
