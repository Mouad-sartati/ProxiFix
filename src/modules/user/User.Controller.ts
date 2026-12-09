import { Request, Response } from "express";
import { UserService } from "./User.Service.js";

export class UserController {
  constructor(private readonly userService: UserService) {}

  public getUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const id  =req.params.id
        if (typeof id !== "string") {
            res.status(400).json({
                success: false,
                message: "Invalid user ID"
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
        const id  =req.params.id
        if (typeof id !== "string") {
            res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
            return;
        }
      const user = await this.userService.updateProfile(
        id,
        req.body,
      );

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
}
