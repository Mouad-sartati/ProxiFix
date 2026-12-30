import { Request, Response } from "express";
import { UserService } from "./User.Service.js";
import { errorMonitor } from "node:events";

export class UserController {
  constructor(private readonly userService: UserService) {}

  public getUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = req.params.id;
      if (typeof id !== "string") {
        res.status(400).json({
          success: false,
          message: "Invalid user ID",
        });
        return;
      }

      const user = await this.userService.getUserById(id);

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  };

  public updateProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = req.params.id;
      if (typeof id !== "string") {
        res.status(400).json({
          success: false,
          message: "Invalid user ID",
        });
        return;
      }
      const user = await this.userService.updateProfile(id, req.body);

      res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: user,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  };

  private handleError(error: unknown, res: Response): void {
    const message =
      error instanceof Error ? error.message : "Internal server error";

    const statusCode =
      message === "User not found"
        ? 404
        : message === "Email already exists"
          ? 409
          : message === "Internal server error"
            ? 500
            : 400;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
  public updateLocation = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const userId = req.user?.userId;
      const { coordinates } = req.body;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
        return;
      }

      if (
        !Array.isArray(coordinates) ||
        coordinates.length !== 2 ||
        typeof coordinates[0] !== "number" ||
        typeof coordinates[1] !== "number"
      ) {
        res.status(400).json({
          success: false,
          message: "Coordinates must contain longitude and latitude",
        });
        return;
      }

      const longitude = coordinates[0];
      const latitude = coordinates[1];

      if (
        longitude < -180 ||
        longitude > 180 ||
        latitude < -90 ||
        latitude > 90
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid longitude or latitude",
        });
        return;
      }

      const validatedCoordinates: [number, number] = [longitude, latitude];

      const user = await this.userService.updateLocation(
        userId,
        validatedCoordinates,
      );

      res.status(200).json({
        success: true,
        message: "Location updated successfully",
        data: user,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  };
  public updateAvailability = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const userId = req.user?.userId;
      const { isAvailable } = req.body;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
        return;
      }

      if (typeof isAvailable !== "boolean") {
        res.status(400).json({
          success: false,
          message: "isAvailable must be a boolean",
        });
        return;
      }

      const user = await this.userService.updateAvailability(
        userId,
        isAvailable,
      );

      res.status(200).json({
        success: true,
        message: "Availability updated successfully",
        data: user,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  };
  public getClientStatistics = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const clientId = req.user?.userId;
      const { startDate, endDate } = req.query;

      if (!clientId) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
        return;
      }

      if (typeof startDate !== "string" || typeof endDate !== "string") {
        res.status(400).json({
          success: false,
          message: "startDate and endDate are required",
        });
        return;
      }

      const statistics = await this.userService.getClientStatistics(
        clientId,
        startDate,
        endDate,
      );

      res.status(200).json({
        success: true,
        data: statistics,
      });
    } catch (error) {
      this.handleError(error, res);
    }
    
  };
  
}
