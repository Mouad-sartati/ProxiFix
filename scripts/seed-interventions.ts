
import "dotenv/config";
import mongoose from "mongoose";

import { UserModel } from "../src/modules/user/User.model.js";
import { SiteModel } from "../src/modules/site/Site.model.js";

import {
  InterventionModel,
  InterventionStatus,
} from "../src/modules/intervention/Intervention.model.js";

const interventions = [
  {
    title: "Internet connection failure",
    description: "The internet connection is not working.",
    siteName: "Marrakech Main Office",
    clientEmail: "ahmed@example.com",
    status: InterventionStatus.A_PRENDRE_EN_CHARGE,
  },
  {
    title: "Air conditioning problem",
    description: "The air conditioning system stopped working.",
    siteName: "Marrakech Shopping Center",
    clientEmail: "sara@example.com",
    status: InterventionStatus.A_PRENDRE_EN_CHARGE,
  },
  {
    title: "Server hardware failure",
    description: "The main server is not responding.",
    siteName: "Marrakech Warehouse",
    clientEmail: "youssef@example.com",
    status: InterventionStatus.A_PRENDRE_EN_CHARGE,
  },
  {
    title: "Security camera failure",
    description: "Several security cameras are offline.",
    siteName: "Casablanca Main Office",
    clientEmail: "fatima@example.com",
    status: InterventionStatus.A_PRENDRE_EN_CHARGE,
  },
  {
    title: "Network switch replacement",
    description: "The network switch needs inspection.",
    siteName: "Casablanca Factory",
    clientEmail: "omar@example.com",
    technicianEmail: "hamza@example.com",
    status: InterventionStatus.AFFECTEE,
  },
  {
    title: "Printer malfunction",
    description: "The office printer is not printing.",
    siteName: "Casablanca Shopping Center",
    clientEmail: "ahmed@example.com",
    technicianEmail: "anas@example.com",
    status: InterventionStatus.AFFECTEE,
  },
  {
    title: "Electrical system repair",
    description: "Electrical equipment needs maintenance.",
    siteName: "Marrakech Main Office",
    clientEmail: "ahmed@example.com",
    technicianEmail: "karim@example.com",
    status: InterventionStatus.EN_COURS,
  },
  {
    title: "Computer workstation failure",
    description: "A workstation cannot start.",
    siteName: "Casablanca Factory",
    clientEmail: "omar@example.com",
    technicianEmail: "salma@example.com",
    status: InterventionStatus.EN_COURS,
  },
  {
    title: "Router configuration",
    description: "The router configuration has been repaired.",
    siteName: "Marrakech Shopping Center",
    clientEmail: "sara@example.com",
    technicianEmail: "mehdi@example.com",
    status: InterventionStatus.TERMINEE,
  },
  {
    title: "Cooling system maintenance",
    description: "The cooling system maintenance is complete.",
    siteName: "Casablanca Main Office",
    clientEmail: "fatima@example.com",
    technicianEmail: "hamza@example.com",
    status: InterventionStatus.TERMINEE,
  },
];

async function seedInterventions(): Promise<void> {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error("MONGO_URI is not defined");
    }

    await mongoose.connect(mongoUri);

    console.log("MongoDB connected");

    for (const item of interventions) {
      const client = await UserModel.findOne({
        email: item.clientEmail,
        role: "client",
      });

      if (!client) {
        throw new Error(`Client not found: ${item.clientEmail}`);
      }

      const site = await SiteModel.findOne({
        name: item.siteName,
        client: client._id,
      });

      if (!site) {
        throw new Error(`Site not found: ${item.siteName}`);
      }

      let technician = null;

      if (item.technicianEmail) {
        technician = await UserModel.findOne({
          email: item.technicianEmail,
          role: "technicien",
        });

        if (!technician) {
          throw new Error(
            `Technician not found: ${item.technicianEmail}`,
          );
        }
      }

      const now = new Date();
      const createdDate = new Date(
        now.getTime() - 2 * 24 * 60 * 60 * 1000,
      );

      const history = [
        {
          status: InterventionStatus.A_PRENDRE_EN_CHARGE,
          actor: client._id,
          date: createdDate,
        },
      ];

      if (
        item.status === InterventionStatus.AFFECTEE ||
        item.status === InterventionStatus.EN_COURS ||
        item.status === InterventionStatus.TERMINEE
      ) {
        history.push({
          status: InterventionStatus.AFFECTEE,
          actor: technician!._id,
          date: new Date(createdDate.getTime() + 60 * 60 * 1000),
        });
      }

      if (
        item.status === InterventionStatus.EN_COURS ||
        item.status === InterventionStatus.TERMINEE
      ) {
        history.push({
          status: InterventionStatus.EN_COURS,
          actor: technician!._id,
          date: new Date(createdDate.getTime() + 2 * 60 * 60 * 1000),
        });
      }

      if (item.status === InterventionStatus.TERMINEE) {
        history.push({
          status: InterventionStatus.TERMINEE,
          actor: technician!._id,
          date: new Date(createdDate.getTime() + 4 * 60 * 60 * 1000),
        });
      }

      const closedAt =
        item.status === InterventionStatus.TERMINEE
          ? new Date(createdDate.getTime() + 4 * 60 * 60 * 1000)
          : null;

      await InterventionModel.findOneAndUpdate(
        {
          title: item.title,
          site: site._id,
        },
        {
          $set: {
            title: item.title,
            description: item.description,
            site: site._id,
            client: client._id,
            secteur: site.secteur,
            location: site.location,
            status: item.status,
            technician: technician?._id ?? null,
            notes: [],
            history,
            closedAt,
          },
          $setOnInsert: {
            createdAt: createdDate,
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
        },
      );

      console.log(`Intervention seeded: ${item.title}`);
    }

    console.log("Interventions seeded successfully");
  } catch (error) {
    console.error("Intervention seeder error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedInterventions();
