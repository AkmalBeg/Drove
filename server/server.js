import "dotenv/config.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);
import authrouter from "./routes/authRoutes.js";

const app = express();

await connectDB();

//cors

const allowedcors=process.env.ORIGINS.split(",");
app.use(cors({
    origin: allowedcors,
    credentials: true,
}));

//middleware
app.use(cookieParser());
app.use(express.json({limit: "100mb"}));

// Root api
app.get("/", (req, res) => {
  res.send("Hello from the server");
});

//routes
app.use("/api/auth",authrouter);

//error handling middleware
app.use((err, req, res, next) => {
    res.status(err.status || 500).json({
        error: {
            message: err.message || "Internal Server Error",
        },
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
