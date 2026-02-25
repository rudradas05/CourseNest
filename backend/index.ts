import express from "express";
import authRoutes from "./routes/auth";
import courseRoutes from "./routes/courses";
import lessonRoutes from "./routes/lessons";
import purchaseRoutes from "./routes/purchases";
import { authMiddleware } from "./middlewares/authMiddleware";
import { getMe } from "./controllers/authController";


const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN ??
  "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const requestOrigin = req.headers.origin;

  if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
    res.header("Access-Control-Allow-Origin", requestOrigin);
    res.header("Vary", "Origin");
  } else if (allowedOrigins.length > 0) {
    res.header("Access-Control-Allow-Origin", allowedOrigins[0] as string);
  }

  res.header("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type,Authorization");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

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
