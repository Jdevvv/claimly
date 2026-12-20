import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Claim, type ClaimStatus, type StatusChange } from './claim.schema.js';

export interface ClaimFilter {
  customerId?: string;
  status?: ClaimStatus;
}

@Injectable()
export class ClaimsRepository {
  constructor(@InjectModel(Claim.name) private readonly claimModel: Model<Claim>) {}

  async create(claim: Omit<Claim, '_id'>): Promise<Claim> {
    const created = await this.claimModel.create(claim);
    return created.toObject();
  }

  findById(id: string): Promise<Claim | null> {
    return this.claimModel.findById(id).lean<Claim>().exec();
  }

  async findPage(
    { customerId, status }: ClaimFilter,
    page: number,
    limit: number,
  ): Promise<{ claims: Claim[]; total: number }> {
    const filter = {
      ...(customerId && { customerId: new Types.ObjectId(customerId) }),
      ...(status && { status }),
    };

    const [claims, total] = await Promise.all([
      this.claimModel
        .find(filter)
        // _id breaks ties, otherwise a claim could show up on two pages
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<Claim[]>()
        .exec(),
      this.claimModel.countDocuments(filter).exec(),
    ]);
    return { claims, total };
  }

  // returns null if the status is no longer `from`, meaning someone else changed it first
  changeStatus(id: string, from: ClaimStatus, change: StatusChange): Promise<Claim | null> {
    return this.claimModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(id), status: from },
        { $set: { status: change.status }, $push: { history: change } },
        { returnDocument: 'after', runValidators: true },
      )
      .lean<Claim>()
      .exec();
  }
}
