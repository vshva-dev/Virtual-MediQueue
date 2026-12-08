import http from "http";
import mongoose from "mongoose";
import { config } from "./config/index.js";
import { connectDB } from "./config/db.js";
import { buildApp } from "./app.js";
import { initSocket } from "./sockets/index.js";
import { logger } from "./utils/logger.js";
import { Appointment, Counter } from "./models/appointment.model.js";

const start = async () => {
    try {
        await connectDB();
        await Promise.all([Appointment.init(), Counter.init()]);
        const app = buildApp();
        const server = http.createServer(app);
        const io = initSocket(server);

        server.listen(config.port, config.host, () => {
            logger.info(`API listening on http://localhost:${config.port} (${config.env})`);
        });

        let shuttingDown = false;
        const shutdown = (signal) => () => {
            if (shuttingDown) return;
            shuttingDown = true;
            logger.info(`${signal} received, shutting down gracefully…`);
            setTimeout(() => process.exit(1), 10_000).unref();
            io.close(async () => {
                try {
                    await mongoose.disconnect();
                    process.exit(0);
                } catch (err) {
                    logger.error(`Failed to disconnect from MongoDB: ${err.message}`);
                    process.exit(1);
                }
            });
        };
        process.on("SIGINT", shutdown("SIGINT"));
        process.on("SIGTERM", shutdown("SIGTERM"));
    } catch (err) {
        logger.error(`Failed to start: ${err.message}`);
        process.exit(1);
    }
};

start();
