
import { Router } from "express";
import { UserController } from "./User.Controller.js";
import { AuthMiddleware } from "../../middlewares/AuthMiddleware.js";
import { AuthorizationMiddleware } from "../../middlewares/AuthorizationMiddleware.js";

export class TechnicienRouter {
  public readonly path = "/techniciens";
  public readonly router: Router;

  constructor(
    private readonly userController: UserController,
    private readonly authMiddleware: AuthMiddleware,
    private readonly authorizationMiddleware: AuthorizationMiddleware,
  ) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.use(
      this.authMiddleware.authenticate.bind(this.authMiddleware),
    );

    this.router.use(
      this.authorizationMiddleware.authorize("technicien"),
    );

    this.router.patch("/me/position", this.userController.updateLocation);

    this.router.patch(
      "/me/disponibilite",
      this.userController.updateAvailability,
    );

    this.router.get("/:id", this.userController.getUser);
    this.router.patch("/:id", this.userController.updateProfile);
  }
}
