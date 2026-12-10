import { UserRole } from "../../../modules/user/User.model.js";

export interface AuthPayload {
    userId: string;
    email: string;
    role: UserRole;
}