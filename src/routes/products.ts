import { Router } from "express";
import { Product } from "../database.js";
import { cache } from "../cache.js";

export const productsRouter: Router = Router();

productsRouter.post("/", async (req, res) => {
  try {
    const product = await Product.create(req.body);
    return res.status(201).json(product);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});

productsRouter.get("/", cache(600), async (req, res) => {
  try {
    const products = await Product.find();
    return res.status(200).json(products);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});

productsRouter.get("/:id", cache(600), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    return res.status(200).json(product);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});

productsRouter.patch("/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        $set: req.body,
      },
      {
        new: true,
      },
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.status(200).json(product);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});

productsRouter.delete("/:id", async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    return res.status(204);
  } catch (err) {
    return res.status(500).json({ message: (err as Error).message });
  }
});
