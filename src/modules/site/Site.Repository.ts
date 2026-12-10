import { BaseRepository } from "../../shared/BaseRepository.js";
import { ISite, SiteModel } from "./Site.model.js";

export class SiteRepository extends BaseRepository<ISite> {

    constructor() {
        super(SiteModel);
    }

    public async findByClient(clientId: string) {
        return this.model
            .find({ client: clientId })
            .sort({ createdAt: -1 })
            .exec();
    }

    public async findByIdAndClient(
        siteId: string,
        clientId: string
    ) {
        return this.model.findOne({
            _id: siteId,
            client: clientId
        }).exec();
    }
} 