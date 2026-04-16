import { env } from "node:process";
import { DataTypes, Sequelize } from "sequelize";

export const sequelize = new Sequelize(env.DATABASE_DSN!);

export const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    age: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "users",
    createdAt: "created_at",
    updatedAt: "updated_at",
  },
);

export async function initializeDatabase(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync();
}
