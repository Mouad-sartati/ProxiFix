
import { Router } from "express";
import { IRoute } from "../../core/types/interfaces/IRouter.js";

import { SecteurController } from "./Secleur.Controller.js"; 
import { AuthMiddleware } from "../../middlewares/AuthMiddleware.js";

export class SecteurRouter implements IRoute {

    public readonly path = "/secteurs";
    public readonly router: Router;

    constructor(
        private readonly secteurController: SecteurController,
        private readonly authMiddleware: AuthMiddleware
    ) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        

        this.router.get(
            "/",
            this.authMiddleware.authenticate.bind(this.authMiddleware),
            this.secteurController.getAll.bind(this.secteurController)
        );

    }
}
