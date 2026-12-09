
import { isValidObjectId, Types } from "mongoose";

import { SiteRepository } from "./Site.Repository.js";
import { SecteurRepository } from "../secteur/Secteur.Repository.js";
import { GeoPoint, ISite } from "./Site.model.js";

// This contract will be implemented by InterventionRepository
export interface ISiteInterventionChecker {
    hasInterventionsForSite(siteId: string): Promise<boolean>;
}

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
        private readonly interventionChecker: ISiteInterventionChecker
    ) {}

    // CREATE SITE
    public async createSite(
        clientId: string,
        data: CreateSiteData
    ) {

        if (!isValidObjectId(clientId)) {
            throw new Error("Invalid client ID");
        }

        const name = this.validateText(data.name, "Site name");
        const address = this.validateText(data.address, "Site address");

        if (!isValidObjectId(data.secteur)) {
            throw new Error("Invalid sector ID");
        }

        const secteur = await this.secteurRepository.findById(
            data.secteur
        );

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
            location
        });
    }

    // GET MY SITES
    public async getMySites(clientId: string) {

        if (!isValidObjectId(clientId)) {
            throw new Error("Invalid client ID");
        }

        return this.siteRepository.findByClient(clientId);
    }

    // UPDATE MY SITE
    public async updateSite(
        siteId: string,
        clientId: string,
        data: UpdateSiteData
    ) {

        if (
            !isValidObjectId(siteId) ||
            !isValidObjectId(clientId)
        ) {
            throw new Error("Invalid ID");
        }

        // Check ownership
        const existingSite =
            await this.siteRepository.findByIdAndClient(
                siteId,
                clientId
            );

        if (!existingSite) {
            throw new Error("Site not found");
        }

        const allowedFields = [
            "name",
            "address",
            "secteur",
            "location"
        ];

        const receivedFields = Object.keys(data);

        if (receivedFields.length === 0) {
            throw new Error("No data provided");
        }

        const hasInvalidField = receivedFields.some(
            field => !allowedFields.includes(field)
        );

        if (hasInvalidField) {
            throw new Error("Invalid update fields");
        }

        const updateData: Partial<ISite> = {};

        // Update name
        if (data.name !== undefined) {
            updateData.name = this.validateText(
                data.name,
                "Site name"
            );
        }

        // Update address
        if (data.address !== undefined) {
            updateData.address = this.validateText(
                data.address,
                "Site address"
            );
        }

        // Check whether location or sector is being changed
        const changesLocation =
            data.location !== undefined ||
            data.secteur !== undefined;

        if (changesLocation) {

            const hasInterventions =
                await this.interventionChecker.hasInterventionsForSite(
                    siteId
                );

            if (hasInterventions) {
                throw new Error(
                    "Site location and sector cannot be changed after the first intervention"
                );
            }
        }

        // Update sector
        if (data.secteur !== undefined) {

            if (!isValidObjectId(data.secteur)) {
                throw new Error("Invalid sector ID");
            }

            const secteur = await this.secteurRepository.findById(
                data.secteur
            );

            if (!secteur) {
                throw new Error("Sector not found");
            }

            if (!secteur.isActive) {
                throw new Error("Sector is inactive");
            }

            updateData.secteur = new Types.ObjectId(data.secteur);
        }

        // Update location
        if (data.location !== undefined) {
            updateData.location = this.validateLocation(data.location);
        }

        return this.siteRepository.update(siteId, updateData);
    }

    // VALIDATE TEXT
    private validateText(
        value: unknown,
        fieldName: string
    ): string {

        if (
            typeof value !== "string" ||
            !value.trim()
        ) {
            throw new Error(`${fieldName} is required`);
        }

        return value.trim();
    }

    // VALIDATE GEOJSON LOCATION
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
            coordinates: [longitude, latitude]
        };
    }
}
