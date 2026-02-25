import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  userId?: string;
  role?: "STUDENT" | "INSTRUCTOR";
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: "Authorization header missing" });
  }

  const token = authHeader.split(" ")[1] as string;

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!,
    ) as jwt.JwtPayload;

    if (!decoded.userId || !decoded.role) {
      return res.status(401).json({ error: "Invalid token payload" });
    }

    req.userId = decoded.userId as string;
    req.role = decoded.role as "STUDENT" | "INSTRUCTOR";

    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};
