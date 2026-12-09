import { isValidObjectId, Types } from "mongoose";

import { IIntervention, InterventionStatus } from "./Intervention.model.js";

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

  // Create a new intervention
  public async createIntervention(
    clientId: string,
    data: CreateInterventionData,
  ) {
    // 1. Validate client ID
    if (!isValidObjectId(clientId)) {
      throw new Error("Invalid client ID");
    }

    // 2. Validate input
    const title = this.validateText(data.title, "Title");
    const description = this.validateText(data.description, "Description");

    if (!isValidObjectId(data.siteId)) {
      throw new Error("Invalid site ID");
    }

    // 3. Check that the site belongs to this client
    const site = await this.siteRepository.findByIdAndClient(
      data.siteId,
      clientId,
    );

    if (!site) {
      throw new Error("Site not found");
    }

    // 4. Check that the sector exists and is active
    const secteur = await this.secteurRepository.findById(
      site.secteur.toString(),
    );

    if (!secteur) {
      throw new Error("Sector not found");
    }

    if (!secteur.isActive) {
      throw new Error("Sector is inactive");
    }

    // 5. Create intervention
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

  // Get all interventions created by a client
  public async getMyInterventions(clientId: string) {
    if (!isValidObjectId(clientId)) {
      throw new Error("Invalid client ID");
    }

    return this.interventionRepository.findByClient(clientId);
  }

  // Get all missions assigned to a technician
  public async getMyMissions(technicianId: string) {
    if (!isValidObjectId(technicianId)) {
      throw new Error("Invalid technician ID");
    }

    return this.interventionRepository.findByTechnician(technicianId);
  }

  // Get intervention details
  public async getInterventionDetails(interventionId: string, userId: string) {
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
      throw new Error("You are not allowed to access this intervention");
    }

    return intervention;
  }

  // Add a note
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

    // Check whether the user is the client or assigned technician
    const isClient = intervention.client.toString() === userId;

    const isAssignedTechnician = intervention.technician?.toString() === userId;

    if (!isClient && !isAssignedTechnician) {
      throw new Error("You are not allowed to add a note");
    }

    // Notes are forbidden after closure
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

  // Validate text
  private validateText(value: unknown, fieldName: string): string {
    if (typeof value !== "string" || !value.trim()) {
      throw new Error(`${fieldName} is required`);
    }

    return value.trim();
  }
}
