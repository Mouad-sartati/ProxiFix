import { Request, Response, NextFunction } from "express";
import { UserRole } from "../modules/user/User.model.js";

export class AuthorizationMiddleware {

    public authorize = (...allowedRoles: UserRole[]) => {

        return (
            req: Request,
            res: Response,
            next: NextFunction
        ): void => {

            if (!req.user) {
                res.status(401).json({
                    success: false,
                    message: "Authentication required M",
                    data :req.user
                });
                return;
            }
if(!req.user.role){
    throw new Error("User role is missing");
}
const role = req.user.role
            if (!allowedRoles.includes(role)) {
                res.status(403).json({
                    success: false,
                    message: "You do not have permission to perform this action"
                });
                return;
            }

            next();
        };
    };
}