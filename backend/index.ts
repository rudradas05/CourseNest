import express from "express";
import authRoutes from "./routes/auth";
import courseRoutes from "./routes/courses";
import lessonRoutes from "./routes/lessons";
import purchaseRoutes from "./routes/purchases";
import { authMiddleware } from "./middlewares/authMiddleware";
import { getMe } from "./controllers/authController";


const app = express();
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/courses", courseRoutes);
app.use("/", lessonRoutes);
app.use("/", purchaseRoutes);
app.get("/me", authMiddleware, getMe);


const port = 3000;

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
