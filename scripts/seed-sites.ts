
import "dotenv/config";
import mongoose from "mongoose";

import { UserModel } from "../src/modules/user/User.model.js";
import { SecteurModel } from "../src/modules/secteur/Secteur.model.js";
import { SiteModel } from "../src/modules/site/Site.model.js";

const sites = [
  {
    name: "Marrakech Main Office",
    address: "Gueliz, Marrakech",
    clientEmail: "ahmed@example.com",
    sectorCode: "MAR",
    coordinates: [-7.9898, 31.6295],
  },
  {
    name: "Marrakech Shopping Center",
    address: "Menara, Marrakech",
    clientEmail: "sara@example.com",
    sectorCode: "MAR",
    coordinates: [-8.012, 31.618],
  },
  {
    name: "Marrakech Warehouse",
    address: "Sidi Ghanem, Marrakech",
    clientEmail: "youssef@example.com",
    sectorCode: "MAR",
    coordinates: [-7.994, 31.665],
  },
  {
    name: "Casablanca Main Office",
    address: "Maarif, Casablanca",
    clientEmail: "fatima@example.com",
    sectorCode: "CAS",
    coordinates: [-7.632, 33.589],
  },
  {
    name: "Casablanca Factory",
    address: "Ain Sebaa, Casablanca",
    clientEmail: "omar@example.com",
    sectorCode: "CAS",
    coordinates: [-7.526, 33.605],
  },
  {
    name: "Casablanca Shopping Center",
    address: "Sidi Maarouf, Casablanca",
    clientEmail: "ahmed@example.com",
    sectorCode: "CAS",
    coordinates: [-7.661, 33.535],
  },
];

async function seedSites(): Promise<void> {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error("MONGO_URI is not defined");
    }

    await mongoose.connect(mongoUri);

    console.log("MongoDB connected");

    for (const siteData of sites) {
      const client = await UserModel.findOne({
        email: siteData.clientEmail,
        role: "client",
      });

      if (!client) {
        throw new Error(`Client not found: ${siteData.clientEmail}`);
      }

      const secteur = await SecteurModel.findOne({
        code: siteData.sectorCode,
      });

      if (!secteur) {
        throw new Error(`Sector not found: ${siteData.sectorCode}`);
      }

      if (!secteur.isActive) {
        throw new Error(`Sector is inactive: ${siteData.sectorCode}`);
      }

      await SiteModel.findOneAndUpdate(
        {
          name: siteData.name,
          client: client._id,
        },
        {
          $set: {
            name: siteData.name,
            address: siteData.address,
            client: client._id,
            secteur: secteur._id,
            location: {
              type: "Point",
              coordinates: siteData.coordinates,
            },
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
        },
      );

      console.log(`Site seeded: ${siteData.name}`);
    }

    console.log("Sites seeded successfully");
  } catch (error) {
    console.error("Site seeder error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedSites();
