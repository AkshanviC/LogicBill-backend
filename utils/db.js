import pkg from "sequelize";

const { Sequelize } = pkg;

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.HOST,
    dialect: process.env.DIALECT,
    dialectOptions: {
      // Only for a local MySQL: lets mysql2 fetch the server's RSA key
      allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY === "true",
    },
  }
);

export default sequelize;
