import { Model, QueryFilter, UpdateQuery } from "mongoose";

export abstract class BaseRepository<T> {
  protected readonly model: Model<T>;

  constructor(model: Model<T>) {
    this.model = model;
  }
  public async create(data: Partial<T>): Promise<T> {
    return await this.model.create(data);
  } 
  public async findById(id: string): Promise<T | null> {
     return await this.model.findById(id).exec();
  }
  public async findOne(filter: QueryFilter<T>): Promise<T | null> {
    return await this.model.findOne(filter).exec();
  }

  public async findAll(filter: QueryFilter<T> = {}): Promise<T[]> {
    return await this.model.find(filter).exec();
  }

  public async update(id: string, data: UpdateQuery<T>): Promise<T | null> {
    return await this.model
      .findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true,
      })
      .exec();
  }
  public async delete(id: string): Promise<T | null> {
    return await this.model.findByIdAndDelete(id).exec();
  }
  public async count(filter: QueryFilter<T> = {}): Promise<number> {
    return await this.model.countDocuments(filter).exec();
  }

  public async exists(filter: QueryFilter<T>): Promise<boolean> {
    const result = await this.model.exists(filter);
    return result !== null;
  }
}
