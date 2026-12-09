
import "dotenv/config";

import { App } from "./App.js";
import { Server } from "./Server.js";

import { AuthRouter } from "./modules/auth/Auth.Routes.js";
import { AuthController } from "./modules/auth/Auth.Controller.js";
import { AuthMiddleware } from "./middlewares/AuthMiddleware.js";
import { UserRepository } from "./modules/user/User.Repository.js";
import { AuthService } from "./modules/auth/Auth.Service.js";
import { SecteurRepository } from "./modules/secteur/Secteur.Repository.js";
import { SecteurService } from "./modules/secteur/Secteur.Service.js";
import { SecteurController } from "./modules/secteur/Secleur.Controller.js";
import { SecteurRouter } from "./modules/secteur/Secteur.Routes.js";
import { SiteRepository } from "./modules/site/Site.Repository.js";
import { SiteService } from "./modules/site/Site.Service.js";

const authMiddleware = new AuthMiddleware();

const authRepository = new UserRepository();
const authService = new AuthService(authRepository);
const authController = new AuthController(authService);

const authRouter = new AuthRouter(
    authController,
    authMiddleware
);

const secteurRepository = new SecteurRepository();
const secteurService =  new SecteurService(secteurRepository);
const secteurController = new SecteurController(secteurService);
const secteurRouter = new SecteurRouter(secteurController,authMiddleware)
 const app = new App([
    authRouter,secteurRouter
]);

const siteRepository = new SiteRepository();
const siteService = new SiteService(siteRepository,secteurRepository,)
 const server = new Server(app);

 server.start().catch((error) => {
    console.error("Failed to start server:", error);
    process.exitCode = 1;
});
