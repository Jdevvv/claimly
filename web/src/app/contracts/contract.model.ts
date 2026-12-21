export type ContractType = 'HOME' | 'AUTO';

export interface Contract {
  id: string;
  number: string;
  type: ContractType;
  startDate: string;
  endDate: string | null;
  active: boolean;
}

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  HOME: 'Habitation',
  AUTO: 'Auto',
};
