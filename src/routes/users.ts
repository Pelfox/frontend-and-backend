import { Router } from "express";
import { User } from "../database.js";
import { cache } from "../cache.js";

export const usersRouter: Router = Router();

usersRouter.post("/", async (req, res) => {
  try {
    const user = await User.create(req.body);
    return res.status(201).json(user);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});

usersRouter.get("/", cache(60), async (req, res) => {
  try {
    const users = await User.find();
    return res.status(200).json(users);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});

usersRouter.get("/:id", cache(60), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    return res.status(200).json(user);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});

usersRouter.patch("/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: req.body,
      },
      {
        new: true,
      },
    );

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json(user);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});

usersRouter.delete("/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    return res.status(204);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});
