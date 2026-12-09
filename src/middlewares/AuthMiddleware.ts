
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface JwtPayload {
    userId: string;
}

export class AuthMiddleware {

    public authenticate = (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {

        try {
            const authHeader = req.headers.authorization;

            if (!authHeader || !authHeader.startsWith("Bearer ")) {
                res.status(401).json({
                    success: false,
                    message: "Access token is required"
                });
                return;
            }
            const token = authHeader.split(" ")[1];

            if (!token) {
                res.status(401).json({
                    success: false,
                    message: "Invalid authorization format"
                });
                return;
            }

            const secret = process.env.JWT_SECRET;

            if (!secret) {
                throw new Error("JWT_SECRET is not configured");
            }

            const decoded = jwt.verify(token, secret);

            if (
                typeof decoded === "string" ||
                typeof decoded.userId !== "string"
            ) {
                res.status(401).json({
                    success: false,
                    message: "Invalid token payload"
                });
                return;
            }

            req.user = {
                userId: decoded.userId
            };

            next();

        } catch (error) {
 
            if (
                error instanceof jwt.TokenExpiredError
            ) {
                res.status(401).json({
                    success: false,
                    message: "Token expired"
                });
                return;
            }

            if (
                error instanceof jwt.JsonWebTokenError
            ) {
                res.status(401).json({
                    success: false,
                    message: "Invalid token"
                });
                return;
            }

            console.error("Authentication error:", error);

            res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    };
}
