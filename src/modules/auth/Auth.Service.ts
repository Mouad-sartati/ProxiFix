
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { UserRepository } from "../user/User.Repository.js";

export interface LoginData {
    email: string;
    password: string;
}

export class AuthService {
    constructor(
        private readonly userRepository: UserRepository
    ) {}

    public async login(data: LoginData) {
        const email = data.email.toLowerCase().trim();

        const user = await this.userRepository.findByEmailWithPassword(email);

        if (!user) {
            throw new Error("Invlid email or password");
        }

        const isPasswordValid = await bcrypt.compare(
            data.password,
            user.password
        );

        if (!isPasswordValid) {
            throw new Error("Invalid email or password");
        }

        const secret = process.env.JWT_SECRET;  
const expiresIn = process.env.JWT_EXPIRES_IN || "1d";
        if (!secret) {
            throw new Error("JWT_SECRET is not configured");
        }
        if (!expiresIn || typeof expiresIn !== "string" ) {
            throw new Error("JWT_EXPIRES_IN is not configured correctly");
        }

        const token = jwt.sign(
            {
                userId: user._id.toString(),
                name: user.name,
                 email: user.email,
                role: user.role
            
                
            },
            secret,
            {
                expiresIn:"1d"

            }
        );

        return {
            user: {
                 id: user._id.toString(),
                 name: user.name,
                 email: user.email,
                role: user.role
            },
            token
        };
    }
    public async me(userId: string) {
    const user = await this.userRepository.findById(userId);

    if (!user) {
        throw new Error("User not found");
    }

    return user;
}
}
