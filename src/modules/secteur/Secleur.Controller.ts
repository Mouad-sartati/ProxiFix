import { Request, Response } from "express";
import { SecteurService } from "./Secteur.Service.js";

export class SecteurController {
  constructor(private readonly secteurService: SecteurService) {}

  public async getAll(req: Request, res: Response): Promise<void> {
    try {
      const activeQuery = req.query.active;

      let isActive: boolean | undefined;

      if (activeQuery !== undefined) {
        if (
          typeof activeQuery !== "string" ||
          (activeQuery !== "true" && activeQuery !== "false")
        ) {
          res.status(400).json({
            success: false,
            message: "Active must be true or false",
          });
          return;
        }

        isActive = activeQuery === "true";
      }

      const secteurs = await this.secteurService.getAllSectors(isActive);

      res.status(200).json({
        success: true,
        results: secteurs.length,
        data: secteurs,
      });
    } catch (error) {
      this.handleError(error, res);
    }
  }

  private handleError(error: unknown, res: Response): void {
    console.error("Secteur Controller Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
