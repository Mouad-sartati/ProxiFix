
import { Router } from "express";

import { IRoute } from "../../core/types/interfaces/IRouter.js";
import { AuthMiddleware } from "../../middlewares/AuthMiddleware.js";
import { InterventionController } from "./Intervention.Controller.js";

export class InterventionRouter implements IRoute {
  public readonly path = "/interventions";
  public readonly router: Router;

  constructor(
    private readonly interventionController: InterventionController,
    private readonly authMiddleware: AuthMiddleware,
  ) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.use(
      this.authMiddleware.authenticate.bind(this.authMiddleware),
    );

    // Client routes
    this.router.post(
      "/",
      this.interventionController.create,
    );

    this.router.get(
      "/",
      this.interventionController.getMyInterventions,
    );

    // Technician missions
    this.router.get(
      "/missions",
      this.interventionController.getMyMissions,
    );

    // Client or assigned technician
    this.router.get(
      "/:id",
      this.interventionController.getDetails,
    );

    this.router.post(
      "/:id/notes",
      this.interventionController.addNote,
    );
  }
}
