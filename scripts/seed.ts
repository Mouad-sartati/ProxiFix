
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { UserModel  ,UserRole} from "../src/modules/user/User.model.js"; 

const users: {
    name: string;
    email: string;
    role: UserRole;
}[] = [
    { name: "Ahmed Client", email: "ahmed@example.com", role: "client" },
    { name: "Sara Client", email: "sara@example.com", role: "client" },
    { name: "Youssef Client", email: "youssef@example.com", role: "client" },
    { name: "Fatima Client", email: "fatima@example.com", role: "client" },
    { name: "Omar Client", email: "omar@example.com", role: "client" },

    { name: "Hamza Technician", email: "hamza@example.com", role: "technicien" },
    { name: "Anas Technician", email: "anas@example.com", role: "technicien" },
    { name: "Karim Technician", email: "karim@example.com", role: "technicien" },
    { name: "Salma Technician", email: "salma@example.com", role: "technicien" },
    { name: "Mehdi Technician", email: "mehdi@example.com", role: "technicien" }
];

const seedUsers = async (): Promise<void> => {
    try {
        const mongoUri = process.env.MONGO_URI;

        if (!mongoUri) {
            throw new Error("MONGO_URI is not configured");
        }

        await mongoose.connect(mongoUri);

        console.log("MongoDB connected");

        const hashedPassword = await bcrypt.hash("ProxiFix123!", 10);

        let createdCount = 0;
        let skippedCount = 0;

        for (const user of users) {
            const existingUser = await UserModel.findOne({
                email: user.email
            });

            if (existingUser) {
                console.log(`Skipped: ${user.email}`);
                skippedCount++;
                continue;
            }

            await UserModel.create({
                ...user,
                password: hashedPassword,
                isAvailable: false
            });

            console.log(`Created: ${user.email}`);
            createdCount++;
        }

        console.log("\nSeed completed!");
        console.log(`Created: ${createdCount}`);
        console.log(`Skipped: ${skippedCount}`);

    } catch (error) {
        console.error("Seed error:", error);
         process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedUsers();
