import express, { Application } from "express";
import { IRoute } from "./core/types/interfaces/IRouter.js"; 
import cookieParser from "cookie-parser";
import cors from "cors";

export class App {

  private readonly app: Application;

  constructor(routes: IRoute[]) {
    this.app = express();

    this.initializeMiddlewares();
    this.initializeRoutes(routes);
  } 

  private initializeMiddlewares(): void {
    this.app.use(
      cors({
        origin: "http://localhost:5173",
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
      })
    );
    this.app.use(express.json());
    this.app.use(cookieParser());
    this.app.use(express.urlencoded({ extended: true }));
  }

  private initializeRoutes(routes: IRoute[]): void {

    routes.forEach((route) => {
      this.app.use(`/api${route.path}`, route.router);
    });

  }

  public getApplication(): Application {
    return this.app;
  }
}