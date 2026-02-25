import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
} from "../controllers/courseController";

const router = Router();

router.post("/", authMiddleware, createCourse);
router.get("/", getAllCourses);
router.get("/:id", getCourseById);
router.patch("/:id", authMiddleware, updateCourse);
router.delete("/:id", authMiddleware, deleteCourse);

export default router;
