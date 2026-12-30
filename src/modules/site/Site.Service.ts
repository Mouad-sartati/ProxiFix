import { isValidObjectId, Types } from "mongoose";
import { InterventionRepository } from "../intervention/Intervention.Repository.js";
import { SiteRepository } from "./Site.Repository.js";
import { SecteurRepository } from "../secteur/Secteur.Repository.js";
import { GeoPoint, ISite } from "./Site.model.js";


export interface CreateSiteData {
  name: string;
  address: string;
  secteur: string;
  location: GeoPoint;
}

export interface UpdateSiteData {
  name?: string;
  address?: string;
  secteur?: string;
  location?: GeoPoint;
}

export class SiteService {
  constructor(
    private readonly siteRepository: SiteRepository,
    private readonly secteurRepository: SecteurRepository,
    private readonly interventionRepository:InterventionRepository
  ) {}

  public async createSite(clientId: string, data: CreateSiteData) {
    if (!isValidObjectId(clientId)) {
      throw new Error("Invalid client ID");
    }

    const name = this.validateText(data.name, "Site name");
    const address = this.validateText(data.address, "Site address");

    if (!isValidObjectId(data.secteur)) {
      throw new Error("Invalid sector ID");
    }

    const secteur = await this.secteurRepository.findById(data.secteur);

    if (!secteur) {
      throw new Error("Sector not found");
    }

    if (!secteur.isActive) {
      throw new Error("Sector is inactive");
    }

    const location = this.validateLocation(data.location);

    return this.siteRepository.create({
      name,
      address,
      client: new Types.ObjectId(clientId),
      secteur: new Types.ObjectId(data.secteur),
      location,
    });
  }

  public async getMySites(clientId: string) {
  if (!isValidObjectId(clientId)) {
    throw new Error("Invalid client ID");
  }

  const sites = await this.siteRepository.findByClient(clientId);

  return Promise.all(
    sites.map(async (site) => ({
      ...site.toObject(),
      hasInterventions:
        await this.interventionRepository.hasInterventionsForSite(
          site._id.toString()
        ),
    }))
  );
}
  public async updateSite(
    siteId: string,
    clientId: string,
    data: UpdateSiteData,
  ) {
    if (!isValidObjectId(siteId) || !isValidObjectId(clientId)) {
      throw new Error("Invalid ID");
    }

    const existingSite = await this.siteRepository.findByIdAndClient(
      siteId,
      clientId,
    );

    if (!existingSite) {
      throw new Error("Site not found");
    }

    const updateData: Partial<ISite> = {};

    if (data.name !== undefined) {
      updateData.name = this.validateText(data.name, "Site name");
    }

    if (data.address !== undefined) {
      updateData.address = this.validateText(data.address, "Site address");
    }
    if (data.name !== undefined) {
      updateData.name = this.validateText(data.name, "Site name");
    }

    if (data.address !== undefined) {
      updateData.address = this.validateText(data.address, "Site address");
    }

    const changesLocation =
      data.location !== undefined || data.secteur !== undefined;

    if (changesLocation) {
      const hasInterventions =
        await this.interventionRepository.hasInterventionsForSite(siteId);

      if (hasInterventions) {
        throw new Error(
          "Site location and sector cannot be changed after the first intervention",
        );
      }
    }

    if (data.secteur !== undefined) {
      if (!isValidObjectId(data.secteur)) {
        throw new Error("Invalid sector ID");
      }

      const secteur = await this.secteurRepository.findById(data.secteur);

      if (!secteur) {
        throw new Error("Sector not found");
      }

      if (!secteur.isActive) {
        throw new Error("Sector is inactive");
      }

      updateData.secteur = new Types.ObjectId(data.secteur);
    }

    if (data.location !== undefined) {
      updateData.location = this.validateLocation(data.location);
    }

    return this.siteRepository.update(siteId, updateData);
  }

  private validateText(value: unknown, fieldName: string): string {
    if (typeof value !== "string" || !value.trim()) {
      throw new Error(`${fieldName} is required`);
    }

    return value.trim();
  }

  private validateLocation(value: unknown): GeoPoint {
    if (
      typeof value !== "object" ||
      value === null ||
      !("type" in value) ||
      !("coordinates" in value)
    ) {
      throw new Error("Invalid GeoJSON location");
    }

    const location = value as GeoPoint;

    if (
      location.type !== "Point" ||
      !Array.isArray(location.coordinates) ||
      location.coordinates.length !== 2
    ) {
      throw new Error("Invalid GeoJSON Point");
    }

    const [longitude, latitude] = location.coordinates;

    if (
      typeof longitude !== "number" ||
      typeof latitude !== "number" ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      throw new Error("Invalid geographic coordinates");
    }

    return {
      type: "Point",
      coordinates: [longitude, latitude],
    };
  }
}
