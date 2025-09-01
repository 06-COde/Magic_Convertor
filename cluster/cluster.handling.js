import cluster from "cluster";
import os from "os";

export default function clusterManager(startServer) {
  const numCPUs = os.cpus().length;

  if (cluster.isPrimary) {
    console.log(`Master ${process.pid} is running`);


    for (let i = 0; i < numCPUs; i++) {
      cluster.fork();
    }

    // Restart worker if it dies
    cluster.on("exit", (worker, code, signal) => {
      console.log(`Worker ${worker.process.pid} died`);
      console.log("Forking another worker...");
      cluster.fork();
    });
  } else {
    console.log(`Worker ${process.pid} started`);
    startServer();
  }
};
