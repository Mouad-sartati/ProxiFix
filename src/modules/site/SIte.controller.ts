import { Request, Response } from "express";
import { SiteService } from "./Site.Service.js";

export class SiteController {
  constructor(private readonly siteService: SiteService) {}

  public async create(req: Request, res: Response): Promise<void> {
    try {
      const clientId = req.user?.userId;

      if (!clientId) {
        res.status(401).json({
          success: false,
          message: "Authentication required",
        });
        return;
      }

      if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid request body",
        });
         return;
      }

      const site = await this.siteService.createSite(clientId, req.body);

      res.status(201).json({
        success: true,
        message: "Site created successfully",
        data: site,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  }

  public async getMySites(req: Request, res: Response): Promise<void> {
    try {
      const clientId = req.user?.userId;

      if (!clientId) {
        res.status(401).json({
          success: false,
          message: "Authentication required",
        });
        return;
      }

      const sites = await this.siteService.getMySites(clientId);

      res.status(200).json({
        success: true,
        results: sites.length,
        data: sites,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  }

  // UPDATE SITE
  public async update(req: Request, res: Response): Promise<void> {
    try {
      const clientId = req.user?.userId;

      if (!clientId) {
        res.status(401).json({
          success: false,
          message: "Authentication required",
        });
        return;
      }

      const { id } = req.params;

      if (typeof id !== "string") {
        res.status(400).json({
          success: false,
          message: "Invalid site ID",
        });
        return;
      }

      if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid request body",
        });
        return;
      }

      const site = await this.siteService.updateSite(id, clientId, req.body);

      res.status(200).json({
        success: true,
        message: "Site updated successfully",
        data: site,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  }

  // HANDLE ERRORS
  private handleError(error: unknown, res: Response): void {
    console.error("Site Controller Error:", error);

    if (!(error instanceof Error)) {
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
      return;
    }

    const message = error.message;

    // Resource not found
    if (message === "Site not found" || message === "Sector not found") {
      res.status(404).json({
        success: false,
        message,
      });
      return;
    }

    // Business rule conflicts
    if (
      message === "Sector is inactive" ||
      message.includes("cannot be changed")
    ) {
      res.status(409).json({
        success: false,
        message,
      });
      return;
    }

    // Validation errors
    if (
      message.includes("Invalid") ||
      message.includes("required") ||
      message.includes("No data provided")
    ) {
      res.status(400).json({
        success: false,
        message,
      });
      return;
    }

    const mongooseError = error as Error & {
      name?: string;
      code?: number;
    };

    if (
      mongooseError.name === "ValidationError" ||
      mongooseError.name === "CastError"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid site data",
      });
      return;
    }

    if (mongooseError.code === 11000) {
      res.status(409).json({
        success: false,
        message: "Duplicate value",
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
