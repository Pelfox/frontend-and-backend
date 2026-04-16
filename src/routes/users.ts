import { Router } from "express";
import { User } from "../database.js";

export const usersRouter: Router = Router();

usersRouter.post("/", async (req, res) => {
  try {
    const user = await User.create(req.body);
    return res.status(201).json(user);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});

usersRouter.get("/", async (req, res) => {
  try {
    const users = await User.findAll();
    return res.status(200).json(users);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});

usersRouter.get("/:id", async (req, res) => {
  try {
    const users = await User.findOne({ where: { id: req.params.id } });
    return res.status(200).json(users);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});

usersRouter.patch("/:id", async (req, res) => {
  try {
    const user = await User.update(req.body, {
      where: { id: req.params.id },
      returning: true,
    });
    return res.status(200).json(user);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});

usersRouter.delete("/:id", async (req, res) => {
  try {
    await User.destroy({ where: { id: req.params.id } });
    return res.status(204);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});
