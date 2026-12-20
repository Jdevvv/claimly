import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export const CONTRACT_TYPES = ['HOME', 'AUTO'] as const;
export type ContractType = (typeof CONTRACT_TYPES)[number];

@Schema({ versionKey: false })
export class Contract {
  _id: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true })
  number: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  customerId: Types.ObjectId;

  @Prop({ type: String, required: true, enum: CONTRACT_TYPES })
  type: ContractType;

  @Prop({ type: Date, required: true })
  startDate: Date;

  // null means the contract is still running
  @Prop({ type: Date, default: null })
  endDate: Date | null;
}

export const ContractSchema = SchemaFactory.createForClass(Contract);
