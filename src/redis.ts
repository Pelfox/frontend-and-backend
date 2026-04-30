import { env } from "node:process";
import { createClient, type RedisClientType } from "redis";

export const redis: RedisClientType = createClient({
  url: env.REDIS_URL ?? "redis://localhost:6379",
});

redis.on("error", (err) => {
  console.error("Redis connection error:", err);
});

await redis.connect();
console.log("Connected to Redis.");
