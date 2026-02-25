import type { Response } from "express";
import type { AuthRequest } from "../middlewares/authMiddleware";
import { prisma } from "../db";
import { PurchaseCourseSchema } from "../schemas";

const purchaseCourse = async (req: AuthRequest, res: Response) => {
  if (req.role !== "STUDENT") {
    return res
      .status(403)
      .json({ error: "Only students can purchase courses" });
  }

  const { courseId } = PurchaseCourseSchema.parse(req.body);

  const course = await prisma.course.findUnique({
    where: { id: courseId },
  });

  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }

  const existingPurchase = await prisma.purchase.findFirst({
    where: {
      userId: req.userId!,
      courseId,
    },
  });

  if (existingPurchase) {
    return res.status(409).json({ error: "Course already purchased" });
  }

  const purchase = await prisma.purchase.create({
    data: {
      userId: req.userId!,
      courseId,
    },
  });

  return res.status(200).json(purchase);
};

const getUserPurchases = async (req: AuthRequest, res: Response) => {
  if (req.userId !== (req.params.id as string)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const purchases = await prisma.purchase.findMany({
    where: { userId: req.params.id as string },
    include: { course: true },
  });

  return res.json(purchases);
};

export { purchaseCourse, getUserPurchases };
