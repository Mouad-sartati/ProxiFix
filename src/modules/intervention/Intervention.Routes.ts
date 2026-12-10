
import { Router } from "express";

import { IRoute } from "../../core/types/interfaces/IRouter.js";
import { AuthMiddleware } from "../../middlewares/AuthMiddleware.js";
import { AuthorizationMiddleware } from "../../middlewares/AuthorizationMiddleware.js";
import { InterventionController } from "./Intervention.Controller.js";

export class InterventionRouter implements IRoute {
  public readonly path = "/interventions";
  public readonly router: Router;

  constructor(
    private readonly interventionController: InterventionController,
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

    this.router.post(
      "/",
      this.authorizationMiddleware.authorize("client"),
      this.interventionController.create,
    );

    this.router.get(
      "/",
      this.authorizationMiddleware.authorize("client"),
      this.interventionController.getMyInterventions,
    );

    this.router.get(
      "/available",
      this.authorizationMiddleware.authorize("technicien"),
      this.interventionController.getAvailableInterventions,
    );

    this.router.post(
      "/:id/accept",
      this.authorizationMiddleware.authorize("technicien"),
      this.interventionController.acceptIntervention,
    );

    this.router.get(
      "/missions",
      this.authorizationMiddleware.authorize("technicien"),
      this.interventionController.getMyMissions,
    );

    this.router.get(
      "/:id",
      this.interventionController.getDetails,
    );

    this.router.post(
      "/:id/notes",
      this.interventionController.addNote,
    );
    this.router.patch(
  "/:id/status",
  this.authorizationMiddleware.authorize("technicien"),
  this.interventionController.updateStatus,
);
  }
}
