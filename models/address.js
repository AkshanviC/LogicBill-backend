import sequelize from "../utils/db.js";
import pkg from "sequelize";
const { DataTypes } = pkg;

const Address = sequelize.define(
  "address",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    from: {
      type: DataTypes.STRING,
    },
    to: {
      type: DataTypes.STRING,
    },
    clientId: {
      type: DataTypes.INTEGER,
      references: {
        model: "clients",
        key: "id",
      },
    },
    fromFullAddress: { type: DataTypes.TEXT },
    toFullAddress: { type: DataTypes.TEXT },
    gstin: { type: DataTypes.STRING(15) },
    State: { type: DataTypes.STRING(100) },
    code: { type: DataTypes.STRING(10) },
    isActive: {type: DataTypes.BOOLEAN, defaultValue: true}
  },
  {
    tableName: "address",
    timestamps: true, // This enables createdAt and updatedAt automatically
    // underscored: true,
    createdAt: "created_at", // maps to your actual DB column
    updatedAt: "updated_at",
  },
);

export default Address;
