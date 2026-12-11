import { Request, Response } from "express";
import { InterventionService } from "./Intervention.Service.js";
import { InterventionStatus } from "./Intervention.model.js";

export class InterventionController {
  constructor(private readonly interventionService: InterventionService) {}

  public create = async (req: Request, res: Response): Promise<void> => {
    try {
      const clientId = req.user?.userId;

      if (!clientId) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
        return;
      }

      const intervention = await this.interventionService.createIntervention(
        clientId,
        req.body,
      );

      res.status(201).json({
        success: true,
        data: intervention,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  };

  public getMyInterventions = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const clientId = req.user?.userId;

      if (!clientId) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
        return;
      }

      const interventions =
        await this.interventionService.getMyInterventions(clientId);

      res.status(200).json({
        success: true,
        results: interventions.length,
        data: interventions,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  };

  public getAvailableInterventions = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const technicianId = req.user?.userId;

      if (!technicianId) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
        return;
      }
      const radiusKm =
        req.query.radius === undefined ? 50 : Number(req.query.radius);

      const interventions =
        await this.interventionService.getAvailableInterventions(
          technicianId,
          radiusKm,
        );

      res.status(200).json({
        success: true,
        results: interventions.length,
        data: interventions,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  };

  public acceptIntervention = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const technicianId = req.user?.userId;

      if (!technicianId) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
        return;
      }

      const id = req.params.id;

      if (typeof id !== "string") {
        res.status(400).json({
          success: false,
          message: "Invalid intervention ID",
        });
        return;
      }

      const intervention = await this.interventionService.acceptIntervention(
        id,
        technicianId,
      );

      res.status(200).json({
        success: true,
        message: "Intervention accepted successfully",
        data: intervention,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  };
  public getMyMissions = async (req: Request, res: Response): Promise<void> => {
    try {
      const technicianId = req.user?.userId;

      if (!technicianId) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
        return;
      }

      const missions =
        await this.interventionService.getMyMissions(technicianId);

      res.status(200).json({
        success: true,
        results: missions.length,
        data: missions,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  };

  public getDetails = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
        return;
      }
      const id = req.params.id;

      if (typeof id !== "string") {
        res.status(400).json({
          success: false,
          message: "Invalid intervention ID",
        });
        return;
      }
      const intervention =
        await this.interventionService.getInterventionDetails(id, userId);

      res.status(200).json({
        success: true,
        data: intervention,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  };

  public addNote = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
        return;
      }

      const id = req.params.id;

      if (typeof id !== "string") {
        res.status(400).json({
          success: false,
          message: "Invalid intervention ID",
        });
        return;
      }
      const intervention = await this.interventionService.addNote(
        id,
        userId,
        req.body.content,
      );

      res.status(201).json({
        success: true,
        data: intervention,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  };

  public updateStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const technicianId = req.user?.userId;
      const status = req.body.status;

      if (!technicianId) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
        return;
      }

      const id = req.params.id;

      if (typeof id !== "string") {
        res.status(400).json({
          success: false,
          message: "Invalid intervention ID",
        });
        return;
      }

      if (!Object.values(InterventionStatus).includes(status)) {
        res.status(400).json({
          success: false,
          message: "Invalid status",
        });
        return;
      }

      const intervention = await this.interventionService.updateStatus(
        id,
        technicianId,
        status,
      );

      res.status(200).json({
        success: true,
        message: "Intervention status updated successfully",
        data: intervention,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  };

  
private handleError(error: unknown, res: Response): void {
  const message =
    error instanceof Error ? error.message : "Internal server error";

  if (message.toLowerCase().includes("not found")) {
    res.status(404).json({
      success: false,
      message,
    });
    return;
  }

  if (
    message.includes("not allowed") ||
    message.includes("Unauthorized")
  ) {
    res.status(403).json({
      success: false,
      message,
    });
    return;
  }

  if (
    message.includes("not available") ||
    message.includes("already have") ||
    message.includes("no longer available") ||
    message.includes("Invalid status transition") ||
    message.includes("status has changed")
  ) {
    res.status(409).json({
      success: false,
      message,
    });
    return;
  }

  if (
    message.includes("Invalid") ||
    message.includes("required") ||
    message.includes("exceed") ||
    message.includes("inactive") ||
    message.includes("closed") ||
    message.includes("Radius must")
  ) {
    res.status(400).json({
      success: false,
      message,
    });
    return;
  }

  console.error(error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}


}
