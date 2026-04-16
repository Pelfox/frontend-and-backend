import "dotenv/config";
import "./database.js";

import express from "express";
import { env } from "node:process";
import { usersRouter } from "./routes/users.js";

const app = express();
app.use(express.json());

// Подвязываем роутеры с реализацией маршрутов.
app.use("/users", usersRouter);

async function bootstrap(): Promise<void> {
  const listenPort = Number(env.LISTEN_PORT ?? "3000");
  app.listen(listenPort, () => {
    console.log(`Server is running on http://localhost:${listenPort}`);
  });
}

void bootstrap();
