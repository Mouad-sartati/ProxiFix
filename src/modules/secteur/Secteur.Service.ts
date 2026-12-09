
import { SecteurRepository } from "./Secteur.Repository.js";

export class SecteurService {

    constructor(
        private readonly secteurRepository: SecteurRepository
    ) {}

    public async getAllSectors(isActive?: boolean) {

        if (isActive !== undefined) {
            return this.secteurRepository.findAll({
                isActive
            });
        }

        return this.secteurRepository.findAll();
    }
}
