import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from './user.schema.js';

@Injectable()
export class UsersRepository {
  constructor(@InjectModel(User.name) private readonly userModel: Model<User>) {}

  findById(id: string): Promise<User | null> {
    return this.userModel.findById(id).lean<User>().exec();
  }

  findByIds(ids: Types.ObjectId[]): Promise<User[]> {
    return this.userModel
      .find({ _id: { $in: ids } })
      .lean<User[]>()
      .exec();
  }
}
