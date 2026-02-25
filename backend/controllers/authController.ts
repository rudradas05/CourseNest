import type { Request, Response } from "express";
import type { AuthRequest } from "../middlewares/authMiddleware";
import bcrypt from "bcrypt";
import { prisma } from "../db";
import { SignupSchema, LoginSchema } from "../schemas";
import { generateToken } from "../utils/jwt";

const registerUser = async (req: Request, res: Response) => {
  const data = SignupSchema.parse(req.body);

  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    return res.status(409).json({ error: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role,
    },
  });

  return res.status(200).json({
    id: user.id,
    email: user.email,
    role: user.role,
  });
};

const getMe = async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const user = await prisma.user.findUnique({
    where: { id: req.userId },
  });

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  return res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
};

const loginUser = async (req: Request, res: Response) => {
  const data = LoginSchema.parse(req.body);

  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    return res.status(400).json({ error: "Invalid credentials" });
  }

  const isValid = await bcrypt.compare(data.password, user.password);

  if (!isValid) {
    return res.status(400).json({ error: "Invalid credentials" });
  }

  const token = generateToken({
    userId: user.id,
    role: user.role,
  });

  return res.json({ token });
};

export { registerUser, loginUser, getMe };
