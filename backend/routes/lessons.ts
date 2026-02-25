import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  createLesson,
  getLessonsByCourse,
} from "../controllers/lessonController";

const router = Router();

router.post("/lessons", authMiddleware, createLesson);
router.get("/courses/:courseId/lessons", getLessonsByCourse);

export default router;
