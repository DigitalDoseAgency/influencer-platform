import { config } from "dotenv";
import http from "http";
import connectDb from "./db/index.js";
import { app } from "./app.js";

config();

const port = process.env.PORT || 8000;

// Create a single HTTP server shared by Express and Socket.IO
const httpServer = http.createServer(app);
connectDb()
  .then(() => {
    httpServer.listen(port, () => {
      console.log(`Server started at http://0.0.0.0:${port}`);
    });
  })
  .catch((err) => {
    console.log("MongoDB connection failed", err);
    process.exit(1);
  });
