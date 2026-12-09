
import mongoose from "mongoose";

export class DatabaseConnection {

     private readonly uri: string;

    constructor() {
        const uri = process.env.MONGO_URI;

        if (!uri) {
            throw new Error("MONGO_URI is not defined");
        }

        this.uri = uri;
    }

    public async connect(): Promise<void> {
        await mongoose.connect(this.uri);

        console.log("MongoDB connected successfully");
    }

    public async disconnect(): Promise<void> {
        await mongoose.disconnect();

        console.log("MongoDB disconnected");
    }
}
