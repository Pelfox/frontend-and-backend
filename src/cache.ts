import type { Request, Response, NextFunction } from "express";
import { redis } from "./redis.js";

export function cache(ttl: number) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const key = `cache:${req.originalUrl}`;

    try {
      const cached = await redis.get(key);
      if (cached) {
        return res.status(200).json(JSON.parse(cached));
      }
    } catch (err) {
      console.error("Redis cache read error:", err);
    }

    const originalJson = res.json.bind(res);
    res.json = (body: unknown) => {
      redis
        .set(key, JSON.stringify(body), { EX: ttl })
        .catch((err) => console.error("Redis cache write error:", err));
      return originalJson(body);
    };

    next();
  };
}
