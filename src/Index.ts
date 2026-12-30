
import "dotenv/config";

import { App } from "./App.js";
import { Server } from "./Server.js";

import { AuthMiddleware } from "./middlewares/AuthMiddleware.js";
import { AuthorizationMiddleware } from "./middlewares/AuthorizationMiddleware.js";
import { AuthRouter } from "./modules/auth/Auth.Routes.js";
import { AuthController } from "./modules/auth/Auth.Controller.js";
import { AuthService } from "./modules/auth/Auth.Service.js";

import { UserRepository } from "./modules/user/User.Repository.js";
import { UserService } from "./modules/user/User.Service.js";
import { UserController } from "./modules/user/User.Controller.js";
import { TechnicienRouter } from "./modules/user/techniciens.Routes.js";

import { SecteurRepository } from "./modules/secteur/Secteur.Repository.js";
import { SecteurService } from "./modules/secteur/Secteur.Service.js";
import { SecteurController } from "./modules/secteur/Secleur.Controller.js";
import { SecteurRouter } from "./modules/secteur/Secteur.Routes.js";

import { SiteRepository } from "./modules/site/Site.Repository.js";
import { SiteService } from "./modules/site/Site.Service.js";
import { SiteController } from "./modules/site/SIte.controller.js";
import { SiteRouter } from "./modules/site/Site.Routes.js";

import { InterventionRepository } from "./modules/intervention/Intervention.Repository.js";
import { InterventionService } from "./modules/intervention/Intervention.Service.js";
import { InterventionController } from "./modules/intervention/Intervention.Controller.js";
import { InterventionRouter } from "./modules/intervention/Intervention.Routes.js";
import { ClientRouter } from "./modules/user/Client.Routes.js";

const authMiddleware = new AuthMiddleware();
const authorizationMiddleware = new AuthorizationMiddleware(); 
const interventionRepository = new InterventionRepository();

const userRepository = new UserRepository();
const userService = new UserService(
  userRepository,
  interventionRepository,
);
const userController  = new UserController(userService)
const technicienRouter =new  TechnicienRouter(userController, authMiddleware, authorizationMiddleware);
const clientRouter = new ClientRouter(userController, authMiddleware, authorizationMiddleware);

const authService = new AuthService(userRepository);
const authController = new AuthController(authService);
const authRouter = new AuthRouter(authController, authMiddleware);

const secteurRepository = new SecteurRepository();
const secteurService = new SecteurService(secteurRepository);
const secteurController = new SecteurController(secteurService);
const secteurRouter = new SecteurRouter(
  secteurController,
  authMiddleware,
);

const siteRepository = new SiteRepository();

const siteService = new SiteService(
  siteRepository,
  secteurRepository,
  interventionRepository,
);

const siteController = new SiteController(siteService);
const siteRouter = new SiteRouter(siteController, authMiddleware, authorizationMiddleware);

const interventionService = new InterventionService(
  interventionRepository,
  siteRepository,
  secteurRepository,
  userRepository,
);

const interventionController = new InterventionController(
  interventionService,
);
const interventionRouter = new InterventionRouter(
  interventionController,
  authMiddleware,
  authorizationMiddleware,
);

const app = new App([
  authRouter,
  secteurRouter,
  siteRouter,
  interventionRouter,
  technicienRouter,
  clientRouter,
]);

const server = new Server(app);

server.start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exitCode = 1;
});
