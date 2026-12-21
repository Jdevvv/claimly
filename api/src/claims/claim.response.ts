import { toDay } from '../common/day.js';
import { allowedTransitions } from './claim-transitions.js';
import type { Claim, ClaimStatus, ClaimType, StatusChange } from './claim.schema.js';

export interface ClaimResponse {
  id: string;
  contractId: string;
  contractNumber: string | null;
  customerId: string;
  customerName: string | null;
  type: ClaimType;
  incidentDate: string;
  description: string;
  estimatedAmount: number;
  status: ClaimStatus;
  // sent to the front so it doesn't have to duplicate the rules
  allowedTransitions: readonly ClaimStatus[];
  history: StatusChange[];
  createdAt: Date;
}

export interface ClaimPageResponse {
  items: ClaimResponse[];
  total: number;
  page: number;
  limit: number;
}

// null if the contract or the customer no longer exists
export interface ClaimLabels {
  contractNumber: string | null;
  customerName: string | null;
}

export function toClaimResponse(claim: Claim, labels: ClaimLabels): ClaimResponse {
  return {
    id: claim._id.toString(),
    contractId: claim.contractId.toString(),
    contractNumber: labels.contractNumber,
    customerId: claim.customerId.toString(),
    customerName: labels.customerName,
    type: claim.type,
    incidentDate: toDay(claim.incidentDate),
    description: claim.description,
    estimatedAmount: claim.estimatedAmount,
    status: claim.status,
    allowedTransitions: allowedTransitions(claim.status),
    history: claim.history.map(({ status, date, author }) => ({ status, date, author })),
    createdAt: claim.createdAt,
  };
}
