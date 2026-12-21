export type ClaimStatus = 'DECLARED' | 'IN_REVIEW' | 'ACCEPTED' | 'REJECTED' | 'CLOSED';

export type ClaimType =
  'WATER_DAMAGE' | 'FIRE' | 'THEFT' | 'COLLISION' | 'GLASS_BREAKAGE' | 'OTHER';

export interface StatusChange {
  status: ClaimStatus;
  date: string;
  author: string;
}

export interface Claim {
  id: string;
  contractId: string;
  customerId: string;
  type: ClaimType;
  incidentDate: string;
  description: string;
  estimatedAmount: number;
  status: ClaimStatus;
  allowedTransitions: ClaimStatus[];
  history: StatusChange[];
  createdAt: string;
}

export interface ClaimPage {
  items: Claim[];
  total: number;
  page: number;
  limit: number;
}

export type NewClaim = Pick<
  Claim,
  'contractId' | 'type' | 'incidentDate' | 'description' | 'estimatedAmount'
>;

export const CLAIM_STATUS_LABELS: Record<ClaimStatus, string> = {
  DECLARED: 'Déclaré',
  IN_REVIEW: "En cours d'étude",
  ACCEPTED: 'Accepté',
  REJECTED: 'Refusé',
  CLOSED: 'Clôturé',
};

export const CLAIM_TYPE_LABELS: Record<ClaimType, string> = {
  WATER_DAMAGE: 'Dégât des eaux',
  FIRE: 'Incendie',
  THEFT: 'Vol',
  COLLISION: 'Collision',
  GLASS_BREAKAGE: 'Bris de glace',
  OTHER: 'Autre',
};
