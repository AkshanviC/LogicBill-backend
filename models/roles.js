import sequelize from "../utils/db.js";
import pkg from "sequelize";
const {DataTypes}=pkg;
const Roles = sequelize.define(
  "roles",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    tableName: "roles",
    timestamps: true, // This enables createdAt and updatedAt automatically
    underscored: true,
  },
);

export default Roles;
