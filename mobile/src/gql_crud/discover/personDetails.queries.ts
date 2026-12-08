import { gql } from "@apollo/client";
import { MEDIA_SUMMARY_FIELDS } from "../media/fragments";

export const PERSON_DETAILS = gql`
  ${MEDIA_SUMMARY_FIELDS}
  query PersonDetails($personId: Int!) {
    personDetails(personId: $personId) {
      id
      name
      profilePath
      credits {
        ...MediaSummaryFields
      }
    }
  }
`;
