
import { isValidObjectId } from "mongoose";
import { InterventionRepository } from "../intervention/Intervention.Repository.js";
import { UserRepository } from "./User.Repository.js";

export interface UpdateUserData {
  name?: string;
  email?: string;
}

export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly interventionRepository: InterventionRepository,
  ) {}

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
      throw new Error("User not found");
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

    return this.userRepository.update(id, updateData);
  }

  public async updateLocation(
    technicianId: string,
    coordinates: [number, number],
  ) {
    if (!isValidObjectId(technicianId)) {
      throw new Error("Invalid technician ID");
    }

    const [longitude, latitude] = coordinates;

    if (
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      throw new Error("Invalid coordinates");
    }

    const technician =
      await this.userRepository.updateTechnicianLocation(technicianId, {
        type: "Point",
        coordinates,
      });

    if (!technician) {
      throw new Error("Technician not found");
    }

    return technician;
  }

  public async updateAvailability(
    technicianId: string,
    isAvailable: boolean,
  ) {
    if (!isValidObjectId(technicianId)) {
      throw new Error("Invalid technician ID");
    }

    const technician =
      await this.userRepository.findById(technicianId);

    if (!technician || technician.role !== "technicien") {
      throw new Error("Technician not found");
    }

    if (isAvailable) {
      const hasActiveIntervention =
        await this.interventionRepository.hasActiveIntervention(
          technicianId,
        );

      if (hasActiveIntervention) {
        throw new Error(
          "Cannot become available while having an active intervention",
        );
      }
    }

    const updatedTechnician =
      await this.userRepository.updateAvailability(
        technicianId,
        isAvailable,
      );

    if (!updatedTechnician) {
      throw new Error("Technician not found");
    }

    return updatedTechnician;
  }

  public async getClientStatistics(
    clientId: string,
    startDateInput: string,
    endDateInput: string,
  ) {
    if (!isValidObjectId(clientId)) {
      throw new Error("Invalid client ID");
    }

    const client = await this.userRepository.findById(clientId);

    if (!client || client.role !== "client") {
      throw new Error("Client not found");
    }

    const startDate = new Date(startDateInput);
    const endDate = new Date(endDateInput);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      throw new Error("Invalid date format");
    }

    if (startDate > endDate) {
      throw new Error("Start date must be before end date");
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(endDateInput)) {
      endDate.setUTCHours(23, 59, 59, 999);
    }

    return this.userRepository.getClientStatistics(
      clientId,
      startDate,
      endDate,
    );
  }
 
}
