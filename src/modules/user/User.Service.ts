import { UserRepository } from "./User.Repository.js";

export interface UpdateUserData {
  name?: string;
  email?: string;
}

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  public async getUserById(id: string) {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  }

  public async updateProfile(id: string, data: UpdateUserData) {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new Error("User not  found");
    }

    const updateData: UpdateUserData = {};

    if (data.name !== undefined) {
      const name = data.name.trim();

      if (!name) {
        throw new Error("Name cannot be empty");
      }

      updateData.name = name;
    }

    if (data.email !== undefined) {
      const email = data.email.trim().toLowerCase();

      if (!email) {
        throw new Error("Email cannot be empty");
      }

      const existingUser = await this.userRepository.findByEmail(email);

      if (existingUser && existingUser._id !== id) {
        throw new Error("Email already exists");
      }

      updateData.email = email;
    }

    if (Object.keys(updateData).length === 0) {
      throw new Error("No data provided for update");
    }

    return await this.userRepository.update(id, updateData);
  }
  public async updateLocation(userId: string, coordinates: [number, number]) {
    const user = await this.userRepository.update(userId, {
      location: {
        type: "Point",
        coordinates,
      },
      positionUpdatedAt: new Date(),
    });

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  }
  public async updateAvailability(userId: string, isAvailable: boolean) {
    const user = await this.userRepository.updateAvailability(
      userId,
      isAvailable,
    );

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  }
}
