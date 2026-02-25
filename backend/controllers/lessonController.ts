import type { Response } from "express";
import type { AuthRequest } from "../middlewares/authMiddleware";
import { prisma } from "../db";
import { CreateLessonSchema } from "../schemas";

const createLesson = async (req: AuthRequest, res: Response) => {
  if (req.role !== "INSTRUCTOR") {
    return res.status(403).json({ error: "Only instructors can add lessons" });
  }

  const data = CreateLessonSchema.parse(req.body);

  const course = await prisma.course.findUnique({
    where: { id: data.courseId },
  });

  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }

  if (course.instructorId !== req.userId) {
    return res.status(403).json({ error: "Not course instructor" });
  }

  const lesson = await prisma.lesson.create({
    data: {
      title: data.title,
      content: data.content,
      courseId: data.courseId,
    },
  });

  return res.status(200).json(lesson);
};

const getLessonsByCourse = async (req: AuthRequest, res: Response) => {
  const lessons = await prisma.lesson.findMany({
    where: { courseId: req.params.courseId as string },
  });

  return res.json(lessons);
};

export { createLesson, getLessonsByCourse };
