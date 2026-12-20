import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export const USER_ROLES = ['customer', 'manager'] as const;
export type UserRole = (typeof USER_ROLES)[number];

@Schema({ versionKey: false })
export class User {
  _id: Types.ObjectId;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: true, enum: USER_ROLES })
  role: UserRole;
}

export const UserSchema = SchemaFactory.createForClass(User);
