import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Claim } from './claim.schema.js';

@Injectable()
export class ClaimsRepository {
  constructor(@InjectModel(Claim.name) private readonly claimModel: Model<Claim>) {}

  async create(claim: Omit<Claim, '_id'>): Promise<Claim> {
    const created = await this.claimModel.create(claim);
    return created.toObject();
  }
}
