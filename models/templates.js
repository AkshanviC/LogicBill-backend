import sequelize from "../utils/db.js";
import pkg from "sequelize";
const {DataTypes}=pkg;
const Templates = sequelize.define("templates", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

export default Templates;
