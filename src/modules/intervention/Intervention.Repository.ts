import { BaseRepository } from "../../shared/BaseRepository.js";
import {
  IIntervention,
  InterventionModel,
  InterventionStatus,
} from "./Intervention.model.js";

export class InterventionRepository extends BaseRepository<IIntervention> {
  constructor() {
    super(InterventionModel);
  }

  public async findByClient(clientId: string) {
    return this.model.find({ client: clientId }).sort({ createdAt: -1 }).exec();
  }

  public async findByTechnician(technicianId: string) {
    return this.model
      .find({ technician: technicianId })
      .sort({ createdAt: -1 })
      .exec();  
  }

  public async findByIdAndClient(interventionId: string, clientId: string) {
    return this.model
      .findOne({
        _id: interventionId,
        client: clientId,
      })
      .exec();
  }

  public async findByIdAndTechnician(
    interventionId: string,
    technicianId: string,
  ) {
    return this.model
      .findOne({
        _id: interventionId,
        technician: technicianId,
      })
      .exec();
  }

  public async hasInterventionsForSite(siteId: string): Promise<boolean> {
    const result = await this.model.exists({
      site: siteId,
    });

    return result !== null;
  }

  public async hasActiveIntervention(technicianId: string): Promise<boolean> {
    const result = await this.model.exists({
      technician: technicianId,
      status: {
        $in: [InterventionStatus.AFFECTEE, InterventionStatus.EN_COURS],
      },
    });

    return result !== null;
  }
}
