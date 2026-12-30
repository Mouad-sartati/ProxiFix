import { Request, Response } from "express";
import { AuthService } from "./Auth.Service.js";

export class AuthController {
  constructor(private readonly authservice: AuthService) {}

  public login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;

      if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password
      ) {
        res.status(400).json({
          success: false,
          message: "Email and password are required",
        });
        return;
      }


      const { user, token } = await this.authservice.login({
        email,
        password,
      });

res.cookie("accessToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
});

res.status(200).json({
    success: true,
    data: {
        user,
    },
});
    } catch (error) {
      this.handleError(error, res);
    }
  };
  public logout = async (req: Request, res: Response): Promise<void> => {
    try {
        res.clearCookie("accessToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",  
        });

        res.status(200).json({
            success: true,
            message: "Logged out successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }}
  public me = async (req: Request, res: Response): Promise<void> => {
    try {
        if(!req.user){
        
        }
        const userId = req.user?.userId;

        if (!userId) {
            res.status(401).json({
                message: "Unauthorized"
            });
            return;
        }

        const user = await this.authservice.me(userId);

        res.status(200).json({
            message: "User retrieved successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Internal server error"
        });
    }
};

  private handleError(error: unknown, res: Response): void {
    if (error instanceof Error) {
      if (error.message === "Invalid  email or password") {
        res.status(401).json({
          success: false,
          message: error.message,
        });
        return;
      }

      if (error.message === "JWT_SECRET is not configured") {
        res.status(500).json({
          success: false,
          message: "Authentication configuration error",
        });
        return;
      }
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
