
import { BaseRepository } from "../../shared/BaseRepository.js";
import { ISecteur, SecteurModel } from "./Secteur.model.js";

export class SecteurRepository extends BaseRepository<ISecteur> {

    constructor() {
        super(SecteurModel);
    }
}
