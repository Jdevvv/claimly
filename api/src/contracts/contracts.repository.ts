import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Contract } from './contract.schema.js';

@Injectable()
export class ContractsRepository {
  constructor(@InjectModel(Contract.name) private readonly contractModel: Model<Contract>) {}

  findByCustomer(customerId: string): Promise<Contract[]> {
    return this.contractModel
      .find({ customerId: new Types.ObjectId(customerId) })
      .sort({ startDate: -1 })
      .lean<Contract[]>()
      .exec();
  }

  findByIds(ids: Types.ObjectId[]): Promise<Contract[]> {
    return this.contractModel
      .find({ _id: { $in: ids } })
      .lean<Contract[]>()
      .exec();
  }

  findOneForCustomer(id: string, customerId: string): Promise<Contract | null> {
    return this.contractModel
      .findOne({ _id: new Types.ObjectId(id), customerId: new Types.ObjectId(customerId) })
      .lean<Contract>()
      .exec();
  }
}
