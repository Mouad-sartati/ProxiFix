
import "dotenv/config";
import { App } from "./App.js";
import { DatabaseConnection } from "./core/database/DatabaseConnection.js";

export class Server {
    private readonly database: DatabaseConnection;

    constructor(
         private readonly app: App
    ) {
        this.database = new DatabaseConnection();
    }

    public async start(): Promise<void> {
        await this.database.connect();

        const port = Number(process.env.PORT) || 3000;

        this.app.getApplication().listen(port, () => {
            console.log(`ProxiFix running on port ${port}`);
        });
    }
}
