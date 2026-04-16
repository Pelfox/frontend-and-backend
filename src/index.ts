import "dotenv/config";

import express from "express";
import { env } from "node:process";
import { initializeDatabase } from "./database.js";
import { usersRouter } from "./routes/users.js";

const app = express();
app.use(express.json());

// Подвязываем роутеры с реализацией маршрутов.
app.use("/users", usersRouter);

async function bootstrap(): Promise<void> {
  await initializeDatabase();

  const listenPort = Number(env.LISTEN_PORT ?? "3000");
  app.listen(listenPort, () => {
    console.log(`Server is running on http://localhost:${listenPort}`);
  });
}

void bootstrap();
