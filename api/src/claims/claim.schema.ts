import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export const CLAIM_STATUSES = ['DECLARED', 'IN_REVIEW', 'ACCEPTED', 'REJECTED', 'CLOSED'] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

export const CLAIM_TYPES = [
  'WATER_DAMAGE',
  'FIRE',
  'THEFT',
  'COLLISION',
  'GLASS_BREAKAGE',
  'OTHER',
] as const;
export type ClaimType = (typeof CLAIM_TYPES)[number];

// author of the status changes made by the app itself
export const SYSTEM_AUTHOR = 'system';

@Schema({ _id: false })
export class StatusChange {
  @Prop({ type: String, required: true, enum: CLAIM_STATUSES })
  status: ClaimStatus;

  @Prop({ type: Date, required: true })
  date: Date;

  // a user id or SYSTEM_AUTHOR
  @Prop({ type: String, required: true })
  author: string;
}

const StatusChangeSchema = SchemaFactory.createForClass(StatusChange);

@Schema({ versionKey: false })
export class Claim {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Contract', required: true })
  contractId: Types.ObjectId;

  // copied from the contract so listing a customer's claims needs no join
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  customerId: Types.ObjectId;

  @Prop({ type: String, required: true, enum: CLAIM_TYPES })
  type: ClaimType;

  @Prop({ type: Date, required: true })
  incidentDate: Date;

  @Prop({ type: String, required: true })
  description: string;

  // in euros
  @Prop({ type: Number, required: true })
  estimatedAmount: number;

  @Prop({ type: String, required: true, enum: CLAIM_STATUSES })
  status: ClaimStatus;

  @Prop({ type: [StatusChangeSchema], required: true })
  history: StatusChange[];

  @Prop({ type: Date, required: true })
  createdAt: Date;
}

export const ClaimSchema = SchemaFactory.createForClass(Claim);

// one per way of listing claims, with the sort included so Mongo doesn't sort in memory
ClaimSchema.index({ createdAt: -1, _id: -1 });
ClaimSchema.index({ status: 1, createdAt: -1, _id: -1 });
ClaimSchema.index({ customerId: 1, createdAt: -1, _id: -1 });
