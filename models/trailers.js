import sequelize from "../utils/db.js";
import pkg from "sequelize";
const {DataTypes}=pkg;
const Trailers = sequelize.define(
  "trailers",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    regNo: {
      type: DataTypes.TEXT,
      field: "regNo",
    },
  },
  {
    tableName: "trailers",
    timestamps: true, // This enables createdAt and updatedAt automatically
    underscored: true,
  },
);

export default Trailers;
