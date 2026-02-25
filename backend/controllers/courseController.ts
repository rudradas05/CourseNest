import type { Response } from "express";
import type { AuthRequest } from "../middlewares/authMiddleware";
import { prisma } from "../db";
import { CreateCourseSchema, UpdateCourseSchema } from "../schemas";

const createCourse = async (req: AuthRequest, res: Response) => {
  if (req.role !== "INSTRUCTOR") {
    return res
      .status(403)
      .json({ error: "Only instructors can create courses" });
  }

  const data = CreateCourseSchema.parse(req.body);

  const course = await prisma.course.create({
    data: {
      title: data.title,
      description: data.description,
      price: data.price,
      instructorId: req.userId!,
    },
  });

  return res.status(200).json(course);
};

const getAllCourses = async (_req: AuthRequest, res: Response) => {
  const courses = await prisma.course.findMany();
  return res.json(courses);
};

const getCourseById = async (req: AuthRequest, res: Response) => {
  const course = await prisma.course.findUnique({
    where: { id: req.params.id as string },
    include: { lessons: true },
  });

  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }

  return res.json(course);
};

const updateCourse = async (req: AuthRequest, res: Response) => {
  if (req.role !== "INSTRUCTOR") {
    return res
      .status(403)
      .json({ error: "Only instructors can update courses" });
  }

  const data = UpdateCourseSchema.parse(req.body);

  const course = await prisma.course.findUnique({
    where: { id: req.params.id as string },
  });

  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }

  if (course.instructorId !== req.userId) {
    return res.status(403).json({ error: "Not course instructor" });
  }

  const updateData: {
    title?: string;
    description?: string;
    price?: number;
  } = {};

  if (data.title !== undefined) {
    updateData.title = data.title;
  }
  if (data.description !== undefined) {
    updateData.description = data.description;
  }
  if (data.price !== undefined) {
    updateData.price = data.price;
  }

  if (Object.keys(updateData).length === 0) {
    return res.status(400).json({ error: "No fields to update" });
  }

  const updated = await prisma.course.update({
    where: { id: course.id },
    data: updateData,
  });

  return res.json(updated);
};

const deleteCourse = async (req: AuthRequest, res: Response) => {
  if (req.role !== "INSTRUCTOR") {
    return res
      .status(403)
      .json({ error: "Only instructors can delete courses" });
  }

  const course = await prisma.course.findUnique({
    where: { id: req.params.id as string },
  });

  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }

  if (course.instructorId !== req.userId) {
    return res.status(403).json({ error: "Not course instructor" });
  }

  await prisma.course.delete({
    where: { id: course.id },
  });

  return res.json({ message: "Course deleted" });
};

export { createCourse, getAllCourses, getCourseById, updateCourse, deleteCourse };
