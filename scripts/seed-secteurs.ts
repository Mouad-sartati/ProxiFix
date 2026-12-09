
import "dotenv/config";
import mongoose from "mongoose";

import { SecteurModel } from "../src/modules/secteur/Secteur.model.js";

const secteurs = [
    {
        code: "MAR",
        label: "Marrakech",
        isActive: true
    },
    {
        code: "CAS",
        label: "Casablanca",
        isActive: true
    },
    {
        code: "TNG",
        label: "Tangier",
        isActive: false
    }
];

const seedSecteurs = async (): Promise<void> => {
    try {
        const mongoUri = process.env.MONGO_URI;

        if (!mongoUri) {
            throw new Error("MONGO_URI is not configured");
        }

        await mongoose.connect(mongoUri);

        console.log("MongoDB connected");

        let created = 0;
        let skipped = 0;

        for (const secteur of secteurs) {

            const result = await SecteurModel.updateOne(
                { code: secteur.code },
                {
                    $setOnInsert: secteur
                },
                { upsert: true }
            );

            if (result.upsertedCount > 0) {
                console.log(`Created: ${secteur.code}`);
                created++;
            } else {
                console.log(`Already exists: ${secteur.code}`);
                skipped++;
            }
        }

        console.log("\nSecteurs seed completed!");
        console.log(`Created: ${created}`);
        console.log(`Skipped: ${skipped}`);

    } catch  (error) {
        console.error("Secteurs seed error:", error);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedSecteurs();
