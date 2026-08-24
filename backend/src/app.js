import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import path from "path";
import { fileURLToPath } from "url";
import * as fs from "node:fs";

import userRouter from "./routes/user.route.js";
import campaignRouter from "./routes/campaign.route.js";
import influencerRouter from "./routes/influencer.routes.js";
import influencerTaskRouter from "./routes/influencerTask.route.js";
import collaborationRouter from "./routes/collaboration.route.js";
import brandRouter from "./routes/brand.route.js";
import instagramRouter from "./routes/instagram.route.js";
import youtubeRouter from "./routes/youtube.route.js";

const app = express();
const dir = "./uploads";

if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
  }),
);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// API Routes
app.use("/api/v1/auth", userRouter);
app.use("/api/v1/campaign", campaignRouter);
app.use("/api/v1/influencer", influencerRouter);
app.use("/api/v1/influencer-tasks", influencerTaskRouter);
app.use("/api/v1/collaborations", collaborationRouter);
app.use("/api/v1/brand", brandRouter);
app.use("/api/v1/instagram", instagramRouter);
app.use("/api/v1/youtube", youtubeRouter);

// Static uploads and production client build
app.use("/uploads", express.static(path.resolve(dir)));
app.use(express.static(path.join(__dirname, "..", "client")));

// SPA fallback for client-side routing
app.get(/^(?!\/uploads|\/api).*$/, (req, res) => {
  res.sendFile(path.resolve(__dirname, "..", "client", "index.html"));
});

export { app };
