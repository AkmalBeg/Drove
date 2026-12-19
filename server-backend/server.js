import "dotenv/config.js";
import dns from "node:dns";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import authRouter from "./routes/authRoutes.js";
import folderRouter from "./routes/folderRoutes.js";
import fileRouter from "./routes/fileRoutes.js";
import shareRouter from "./routes/shareRoutes.js";
import trashRouter from "./routes/trashRoutes.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";
import { apiLimiter, authLimiter } from "./middlewares/rateLimiter.js";
import helmet from "helmet";
// Some networks can't resolve the mongodb+srv:// DNS records, so use Google DNS
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();
app.use(apiLimiter);
app.use(helmet());

await connectDB();

// CORS
const allowedOrigins = (process.env.ORIGINS || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Middleware (file uploads go through multer, so JSON bodies can stay small)
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use("/api",apiLimiter);

// Root route
app.get("/", (req, res) => {
  res.send("Hello from the server");
});

// Routes
app.use("/api/auth", authLimiter, authRouter);
app.use(["/api/folders", "/api/folder"], folderRouter);
app.use("/api/files", fileRouter);
app.use("/api/shares", shareRouter);
app.use("/api/trash", trashRouter);

// 404 + error handling (must come after the routes)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
