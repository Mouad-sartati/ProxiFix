import { BaseRepository } from "../../shared/BaseRepository.js";
import {
  IIntervention,
  InterventionModel,
  InterventionStatus,
} from "./Intervention.model.js";
import { GeoPoint } from "../user/User.model.js";

export class InterventionRepository extends BaseRepository<IIntervention> {
  
  constructor() {
    super(InterventionModel);
  }

 
public async findByClient(clientId: string) {
  return this.model
    .find({ client: clientId })
    .populate("site", "name address")
    .populate("secteur", "code label isActive")
    .sort({ createdAt: -1 })
    .exec();
}


public async findByTechnician(technicianId: string) {
  return this.model
    .find({ technician: technicianId })
    .populate("site", "name address")
    .populate("secteur", "code label")
    .sort({ createdAt: -1 })
    .exec();
}


  
public async findAvailableInterventions(
  location: GeoPoint,
  radiusKm: number = 50,
) {
  return this.model.aggregate([
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates: location.coordinates,
        },
        key: "location",
        distanceField: "distance",
        distanceMultiplier: 0.001,
        maxDistance: radiusKm * 1000,
        spherical: true,
        query: {
          status: InterventionStatus.A_PRENDRE_EN_CHARGE,
          technician: null,
        },
      },
    },
    {
      $limit: 5,
    },
    {
      $lookup: {
        from: "sites",
        localField: "site",
        foreignField: "_id",
        as: "site",
      },
    },
    {
      $unwind: "$site",
    },
    {
      $lookup: {
        from: "secteurs",
        localField: "secteur",
        foreignField: "_id",
        as: "secteur",
      },
    },
    {
      $unwind: "$secteur",
    },
    {
      $project: {
        title: 1,
        description: 1,
        status: 1,
        location: 1,
        distance: 1,
        createdAt: 1,
        site: {
          name: "$site.name",
          address: "$site.address",
        },
        secteur: {
          code: "$secteur.code",
          label: "$secteur.label",
        },
      },
    },
  ]);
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

  public async acceptIntervention(
    interventionId: string,
    technicianId: string,
  ) {
    return this.model
      .findOneAndUpdate(
        {
          _id: interventionId,
          status: InterventionStatus.A_PRENDRE_EN_CHARGE,
          technician: null,
        },
        {
          $set: {
            technician: technicianId,
            status: InterventionStatus.AFFECTEE,
          },
          $push: {
            history: {
              status: InterventionStatus.AFFECTEE,
              actor: technicianId,
              date: new Date(),
            },
          },
        },
        {
          new: true,
          runValidators: true,
        },
      )
      .exec();
  }
  public async updateStatus(
    interventionId: string,
    technicianId: string,
    currentStatus: InterventionStatus,
    newStatus: InterventionStatus,
  ) {
    const update: any = {
      $set: {
        status: newStatus,
      },
      $push: {
        history: {
          status: newStatus,
          actor: technicianId,
          date: new Date(),
        },
      },
    };

    if (newStatus === InterventionStatus.TERMINEE) {
      update.$set.closedAt = new Date();
    }

    return this.model
      .findOneAndUpdate(
        {
          _id: interventionId,
          technician: technicianId,
          status: currentStatus,
        },
        update,
        { new: true },
      )
      .exec();
  }
 public async findDetailsById(interventionId: string) {
  return this.model
    .findById(interventionId)
    .populate("site", "name address")
    .populate("secteur", "code label isActive")
    .populate("technician", "name")
    .populate("notes.author", "name")
    .populate("history.actor", "name")
    .exec();
} 
}
