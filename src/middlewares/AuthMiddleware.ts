
import { Request, Response, NextFunction } from "express";
import { AuthPayload } from "../core/types/interfaces/AuthPayload.js";
import jwt from "jsonwebtoken";

export class AuthMiddleware {
    public authenticate = (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {
        const token = req.cookies?.accessToken;

        if (!token) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }

        try {
            const secret = process.env.JWT_SECRET;

            if (!secret) {
                res.status(500).json({
                    success: false,
                    message: "JWT configuration error",
                });
                return;
            }

            const decoded = jwt.verify(token, secret);

            if (
                typeof decoded === "string" ||
                !decoded.userId ||
                !decoded.email ||
                !["client", "technicien"].includes(decoded.role)
            ) {
                res.status(401).json({
                    success: false,
                    message: "Invalid token payload",
                });
                return;
            }

            req.user = {
                userId: decoded.userId,
                email: decoded.email,
                role: decoded.role,
            };

            next();
        } catch {
            res.status(401).json({
                success: false,
                message: "Invalid or expired token",
            });
        }
    };
}
