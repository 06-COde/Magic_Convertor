import express from "express";
import cors from "cors";
import helmet from "helmet";
import "dotenv/config";
import clusterManager from "./cluster/cluster.handling.js";
import { errorHandler } from "./middlewares/error.handeling.js";
import { validateEnv } from "./utils/envValidators.js";
import fileRoutes from "./routes/file.routes.js";

function startServer() {
  const app = express();
  const PORT = process.env.PORT || 4000;

  validateEnv();

  // Middleware
  app.use(helmet());         
  app.use(cors());           
  app.use(express.json());   

  // Routes
  app.get("/", (req, res) => {
    res.send(`Hello from Worker ${process.pid}`);
  });

  app.get("/health", (req, res) => {
    res.json({
      timestamp: new Date(),
      uptime: process.uptime(),
      message: "Server is healthy",
      worker: process.pid, 
    });
  });

  app.use(errorHandler);
   app.use("/api/files", fileRoutes);


  // Start server
  app.listen(PORT, () => {
    console.log(`🚀 Worker ${process.pid} is running on http://localhost:${PORT}`);
  });
}

//cluster start
clusterManager(startServer);
