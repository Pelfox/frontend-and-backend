import { env } from "node:process";
import mongoose, { Schema } from "mongoose";

export const db = mongoose.connect(env.DATABASE_DSN!);

const userSchema = new Schema(
  {
    first_name: { type: String, required: true },
    last_name: { type: String, required: true },
    age: { type: Number, required: true },
  },
  {
    timestamps: true,
  },
);

export const User = mongoose.model("User", userSchema);

const productSchema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
  },
  {
    timestamps: true,
  },
);

export const Product = mongoose.model("Product", productSchema);
