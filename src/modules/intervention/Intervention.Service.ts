import { isValidObjectId, Types } from "mongoose";

import { InterventionStatus } from "./Intervention.model.js";

import { InterventionRepository } from "./Intervention.Repository.js";
import { SiteRepository } from "../site/Site.Repository.js";
import { SecteurRepository } from "../secteur/Secteur.Repository.js";
import { UserRepository } from "../user/User.Repository.js";

export interface CreateInterventionData {
  title: string;
  description: string;
  siteId: string;
}

export class InterventionService {
  constructor(
    private readonly interventionRepository: InterventionRepository,
    private readonly siteRepository: SiteRepository,
    private readonly secteurRepository: SecteurRepository,
    private readonly userRepository: UserRepository,
  ) {}

  public async createIntervention(
    clientId: string,
    data: CreateInterventionData,
  ) {
    if (!isValidObjectId(clientId)) {
      throw new Error("Invalid client ID");
    }

    const title = this.validateText(data.title, "Title");
    const description = this.validateText(data.description, "Description");

    if (!isValidObjectId(data.siteId)) {
      throw new Error("Invalid site ID");
    }

    const site = await this.siteRepository.findByIdAndClient(
      data.siteId,
      clientId,
    );

    if (!site) {
      throw new Error("Site not found");
    }

    const secteur = await this.secteurRepository.findById(
      site.secteur.toString(),
    );

    if (!secteur) {
      throw new Error("Sector not found");
    }

    if (!secteur.isActive) {
      throw new Error("Sector is inactive");
    }

    return this.interventionRepository.create({
      title,
      description,
      site: site._id,
      client: new Types.ObjectId(clientId),
      secteur: site.secteur,
      location: site.location,
      status: InterventionStatus.A_PRENDRE_EN_CHARGE,
      notes: [],
      history: [
        {
          status: InterventionStatus.A_PRENDRE_EN_CHARGE,
          actor: new Types.ObjectId(clientId),
          date: new Date(),
        },
      ],
    });
  }

  public async getMyInterventions(clientId: string) {
    if (!isValidObjectId(clientId)) {
      throw new Error("Invalid client ID");
    }

    return this.interventionRepository.findByClient(clientId);
  }

  public async getAvailableInterventions(
    technicianId: string,
    radiusKm: number = 50,
  ) {
    if (!isValidObjectId(technicianId)) {
      throw new Error("Invalid technician ID");
    }

    if (!Number.isFinite(radiusKm) || radiusKm < 0.1 || radiusKm > 50) {
      throw new Error("Radius must be between 0.1 and 50 km");
    }

    const technician = await this.userRepository.findById(technicianId);

    if (!technician || technician.role !== "technicien") {
      throw new Error("Technician not found");
    }

    if (!technician.isAvailable) {
      throw new Error("You are not available for new interventions");
    }

    if (
      !technician.location ||
      !technician.location.coordinates ||
      technician.location.coordinates.length !== 2
    ) {
      throw new Error("Technician location is required");
    }

    const hasActiveIntervention =
      await this.interventionRepository.hasActiveIntervention(technicianId);

    if (hasActiveIntervention) {
      throw new Error("You already have an active intervention");
    }

    return this.interventionRepository.findAvailableInterventions(
      technician.location,
      radiusKm,
    );
  }

  public async getMyMissions(technicianId: string) {
    if (!isValidObjectId(technicianId)) {
      throw new Error("Invalid technician ID");
    }

    return this.interventionRepository.findByTechnician(technicianId);
  }

  public async acceptIntervention(
    interventionId: string,
    technicianId: string,
  ) {
    if (!isValidObjectId(interventionId) || !isValidObjectId(technicianId)) {
      throw new Error("Invalid ID");
    }

    const technician = await this.userRepository.findById(technicianId);

    if (!technician || technician.role !== "technicien") {
      throw new Error("Technician not found");
    }
    const hasActiveIntervention =
      await this.interventionRepository.hasActiveIntervention(technicianId);

    if (hasActiveIntervention) {
      throw new Error("You already have an active intervention");
    }

    if (!technician.location || technician.location.coordinates.length !== 2) {
      throw new Error("Technician location is required");
    }

    const intervention =
      await this.interventionRepository.findById(interventionId);

    if (!intervention) {
      throw new Error("Intervention not found");
    }

    if (
      intervention.status !== InterventionStatus.A_PRENDRE_EN_CHARGE ||
      intervention.technician
    ) {
      throw new Error("Intervention is no longer available");
    }

    if (
      !intervention.location ||
      intervention.location.coordinates.length !== 2
    ) {
      throw new Error("Intervention location is required");
    }

    const distance = this.calculateDistance(
      technician.location.coordinates as [number, number],
      intervention.location.coordinates as [number, number],
    );

    if (distance > 50) {
      throw new Error("Intervention is outside your 50 km radius");
    }

    const reserved = await this.userRepository.reserveTechnician(technicianId);

    if (!reserved) {
      throw new Error(
        "You are not available or already have an active intervention",
      );
    }

    try {
      const accepted = await this.interventionRepository.acceptIntervention(
        interventionId,
        technicianId,
      );

      if (!accepted) {
        throw new Error("Intervention is no longer available");
      }

      return accepted;
    } catch (error) {
      await this.userRepository.setTechnicianAvailability(technicianId, true);

      throw error;
    }
  }

  private calculateDistance(
    coordinates1: [number, number],
    coordinates2: [number, number],
  ): number {
    const [longitude1, latitude1] = coordinates1;
    const [longitude2, latitude2] = coordinates2;

    const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

    const earthRadiusKm = 6371;

    const lat1 = toRadians(latitude1);
    const lat2 = toRadians(latitude2);

    const deltaLat = toRadians(latitude2 - latitude1);
    const deltaLng = toRadians(longitude2 - longitude1);

    const a =
      Math.sin(deltaLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return earthRadiusKm * c;
  }

 public async getInterventionDetails(
  interventionId: string,
  userId: string
) {
  if (!isValidObjectId(interventionId) || !isValidObjectId(userId)) {
    throw new Error("Invalid ID");
  }

  const [intervention, user] = await Promise.all([
    this.interventionRepository.findDetailsById(interventionId),
    this.userRepository.findById(userId),
  ]);

  if (!intervention) {
    throw new Error("Intervention not found");
  }

  if (!user) {
    throw new Error("User not found");
  }

  const isClient =
    user.role === "client" &&
    intervention.client.toString() === userId;

  const technicianId =
    intervention.technician?._id?.toString() ??
    intervention.technician?.toString();

  const isAssignedTechnician =
    user.role === "technicien" && technicianId === userId;

  const isAvailableForTechnician =
    user.role === "technicien" &&
    intervention.status === InterventionStatus.A_PRENDRE_EN_CHARGE &&
    !technicianId;

  if (!isClient && !isAssignedTechnician && !isAvailableForTechnician) {
    throw new Error("You are not allowed to access this intervention");
  }

  return intervention;
}

  public async addNote(
    interventionId: string,
    userId: string,
    content: string,
  ) {
    if (!isValidObjectId(interventionId) || !isValidObjectId(userId)) {
      throw new Error("Invalid ID");
    }

    const intervention =
      await this.interventionRepository.findById(interventionId);

    if (!intervention) {
      throw new Error("Intervention not found");
    }

    const isClient = intervention.client.toString() === userId;

    const isAssignedTechnician = intervention.technician?.toString() === userId;

    if (!isClient && !isAssignedTechnician) {
      throw new Error("You are not allowed to add a note");
    }

    if (intervention.status === InterventionStatus.TERMINEE) {
      throw new Error("Cannot add notes to a closed intervention");
    }

    const noteContent = this.validateText(content, "Note");

    if (noteContent.length > 1000) {
      throw new Error("Note cannot exceed 1000 characters");
    }

    intervention.notes.push({
      author: new Types.ObjectId(userId),
      content: noteContent,
      createdAt: new Date(),
    });

    return this.interventionRepository.update(interventionId, {
      notes: intervention.notes,
    });
  }

  private validateText(value: unknown, fieldName: string): string {
    if (typeof value !== "string" || !value.trim()) {
      throw new Error(`${fieldName} is required`);
    }

    return value.trim();
  }
  public async updateStatus(
    interventionId: string,
    technicianId: string,
    newStatus: InterventionStatus,
  ) {
    if (!interventionId || !technicianId) {
      throw new Error("Invalid intervention or technician ID");
    }

    const technician = await this.userRepository.findById(technicianId);

    if (!technician || technician.role !== "technicien") {
      throw new Error("Unauthorized");
    }

    const intervention =
      await this.interventionRepository.findByIdAndTechnician(
        interventionId,
        technicianId,
      );

    if (!intervention) {
      throw new Error("Intervention not found");
    }

    const allowedTransitions: Partial<
      Record<InterventionStatus, InterventionStatus>
    > = {
      [InterventionStatus.AFFECTEE]: InterventionStatus.EN_COURS,
      [InterventionStatus.EN_COURS]: InterventionStatus.TERMINEE,
    };

    const expectedNextStatus = allowedTransitions[intervention.status];

    if (expectedNextStatus !== newStatus) {
      throw new Error("Invalid status transition");
    }

    const updatedIntervention = await this.interventionRepository.updateStatus(
      interventionId,
      technicianId,
      intervention.status,
      newStatus,
    );

    if (!updatedIntervention) {
      throw new Error(
        "Intervention status has changed or is no longer available",
      );
    }

    if (newStatus === InterventionStatus.TERMINEE) {
      await this.userRepository.setTechnicianAvailability(technicianId, true);
    }

    return updatedIntervention;
  }
}
