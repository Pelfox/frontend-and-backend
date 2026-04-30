import "dotenv/config";
import "./database.js";
import "./redis.js";

import express from "express";
import { env } from "node:process";
import { usersRouter } from "./routes/users.js";
import { productsRouter } from "./routes/products.js";

const app = express();
const listenPort = Number(env.LISTEN_PORT ?? "3000");
const instanceId = env.INSTANCE_ID ?? `backend-${listenPort}`;

app.use(express.json());

app.use((_req, res, next) => {
  res.setHeader("X-Backend-Instance", instanceId);
  next();
});

app.get("/", (_req, res) => {
  return res.status(200).json({
    message: "Backend server is running.",
    instanceId,
    listenPort,
  });
});

app.get("/health", (_req, res) => {
  return res.status(200).json({
    status: "ok",
    instanceId,
    listenPort,
    pid: process.pid,
    uptime: Number(process.uptime().toFixed(3)),
  });
});

// Подвязываем роутеры с реализацией маршрутов.
app.use("/users", usersRouter);
app.use("/products", productsRouter);

async function bootstrap(): Promise<void> {
  app.listen(listenPort, () => {
    console.log(
      `Server ${instanceId} is running on http://localhost:${listenPort}`,
    );
  });
}

void bootstrap();
