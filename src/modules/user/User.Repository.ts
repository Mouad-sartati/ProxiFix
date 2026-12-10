import { BaseRepository } from "../../shared/BaseRepository.js";
import { IUser, UserModel } from "./User.model.js";

export class UserRepository extends BaseRepository<IUser> {
  constructor() {
    super(UserModel);
  }
  public async findByEmail(email: string): Promise<IUser | null> {
    return await this.model
      .findOne({ email: email.toLowerCase().trim() })
      .exec();
  }

  public async findByROle(role: IUser["role"]): Promise<IUser[]> {
    return await this.model.find({ role }).exec();
  }
  public async findByEmailWithPassword(email: string) {
    return this.model
      .findOne({
        email: email.toLowerCase().trim(),
      })
      .select("+password")
      .exec();
  }

  public async reserveTechnician(technicianId: string) {
    return this.model
      .findOneAndUpdate(
        {
          _id: technicianId,
          role: "technicien",
          isAvailable: true,
        },
        {
          $set: {
            isAvailable: false,
          },
        },
        {
          new: true,
        },
      )
      .exec();
  }

  public async setTechnicianAvailability(
    technicianId: string,
    isAvailable: boolean,
  ) {
    return this.model
      .findOneAndUpdate(
        {
          _id: technicianId,
          role: "technicien",
        },
        {
          $set: {
            isAvailable,
          },
        },
        {
          new: true,
        },
      )
      .exec();
  }
  public async updateAvailability(userId: string, isAvailable: boolean) {
    return this.model
      .findOneAndUpdate(
        {
          _id: userId,
          role: "technicien",
        },
        {
          $set: { isAvailable },
        },
        {
          new: true,
        },
      )
      .exec();
  }
}
