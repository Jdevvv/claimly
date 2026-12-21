import { HttpErrorResponse } from '@angular/common/http';

const MESSAGES: Partial<Record<string, string>> = {
  CONTRACT_NOT_ACTIVE: "Ce contrat n'était pas actif à la date du sinistre.",
  INCIDENT_IN_FUTURE: 'La date du sinistre ne peut pas être dans le futur.',
  CONTRACT_NOT_FOUND: "Ce contrat n'existe pas ou ne vous appartient pas.",
  CLAIM_NOT_FOUND: "Ce sinistre n'existe pas.",
  INVALID_STATUS_TRANSITION: "Ce changement de statut n'est plus possible.",
  CLAIM_STATUS_CONFLICT: 'Un autre gestionnaire vient de modifier ce sinistre.',
};

// relies on the error code, the API message is in English and meant for devs
export function apiErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const { code } = (error.error ?? {}) as { code?: string };
    const message = code && MESSAGES[code];
    if (message) return message;
    if (error.status === 400) return 'Certains champs sont invalides, vérifiez votre saisie.';
  }
  return 'Une erreur est survenue, réessayez dans quelques instants.';
}
