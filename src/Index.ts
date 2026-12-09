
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
import { SiteController } from "./modules/site/SIte.controller.js";
import { SiteRouter } from "./modules/site/Site.Routes.js";

import { InterventionRepository } from "./modules/intervention/Intervention.Repository.js";
import { InterventionService } from "./modules/intervention/Intervention.Service.js";
import { InterventionController } from "./modules/intervention/Intervention.Controller.js";
import { InterventionRouter } from "./modules/intervention/Intervention.Routes.js";

// Middleware
const authMiddleware = new AuthMiddleware();

// User
const userRepository = new UserRepository();

// Auth
const authService = new AuthService(userRepository);
const authController = new AuthController(authService);
const authRouter = new AuthRouter(authController, authMiddleware);

// Secteur
const secteurRepository = new SecteurRepository();
const secteurService = new SecteurService(secteurRepository);
const secteurController = new SecteurController(secteurService);
const secteurRouter = new SecteurRouter(
  secteurController,
  authMiddleware,
);

// Site and Intervention repositories
const siteRepository = new SiteRepository();
const interventionRepository = new InterventionRepository();

// Site
const siteService = new SiteService(
  siteRepository,
  secteurRepository,
  interventionRepository,
);

const siteController = new SiteController(siteService);
const siteRouter = new SiteRouter(siteController, authMiddleware);

// Intervention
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
);

// App
const app = new App([
  authRouter,
  secteurRouter,
  siteRouter,
  interventionRouter,
]);

// Server
const server = new Server(app);

server.start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exitCode = 1;
});
