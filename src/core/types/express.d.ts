import { AuthPayload } from "./interfaces/AuthPayload.ts";

declare global {
    namespace Express {
        interface Request {
             user?: AuthPayload
        }
    }
}

export {};
