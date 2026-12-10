
import { Router } from "express";
import { IRoute } from "../../core/types/interfaces/IRouter.js";

import { SiteController } from "./SIte.controller.js"; 
import { AuthMiddleware } from "../../middlewares/AuthMiddleware.js";
import { AuthorizationMiddleware } from "../../middlewares/AuthorizationMiddleware.js";
export class SiteRouter implements IRoute {

    public readonly path = "/sites";
    public readonly router: Router;

     constructor(
        private readonly siteController: SiteController,
        private readonly authMiddleware: AuthMiddleware,
        private readonly authorizationMiddleware: AuthorizationMiddleware
    ) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {

        this.router.use(
            this.authMiddleware.authenticate.bind(this.authMiddleware),this.authorizationMiddleware.authorize("client").bind(this.authorizationMiddleware)
        );

        this.router.post(
            "/",
            this.siteController.create.bind(this.siteController)
        );

        this.router.get(
            "/",
            this.siteController.getMySites.bind(this.siteController)
        );

        this.router.patch(
            "/:id",
            this.siteController.update.bind(this.siteController)
        );
    }
}
