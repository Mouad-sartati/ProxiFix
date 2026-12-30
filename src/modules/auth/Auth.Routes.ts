import { Router } from "express";
import { IRoute } from "../../core/types/interfaces/IRouter.js";

import { AuthController } from "./Auth.Controller.js";
import { AuthMiddleware } from "../../middlewares/AuthMiddleware.js";

export class AuthRouter implements IRoute {
  public readonly path = "/auth";
  public readonly router: Router;

  constructor(
    private readonly authController: AuthController,
    private readonly authMiddleware: AuthMiddleware,
  ) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      "/login",
 
      this.authController.login.bind(this.authController),
    );
      this.router.post(
        "/logout",
        this.authController.logout.bind(this.authController),
    );

    this.router.get(
      "/me",
      this.authMiddleware.authenticate.bind(this.authMiddleware),
      this.authController.me.bind(this.authController),
    );
  }
}
