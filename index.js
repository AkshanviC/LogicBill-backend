import "./utils/env.js";
import expess from "express";
import bodyParser from "body-parser";
import cors from "cors";
import sequelize from "./utils/db.js";
import "./associations/associations.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";
import trailerRoutes from "./routes/trailerRoutes.js";
import driverRoutes from "./routes/driverRoutes.js";
import clientRoutes from "./routes/clientRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import transportFirmRoutes from "./routes/transportFirmRoutes.js";
import addressRoutes from "./routes/addressRoutes.js";
import cookieParser from "cookie-parser";
import { verifyToken } from "./middleware/auth.js";
import { apiLimiter } from "./middleware/rateLimit.js";

const app = expess();
app.set("trust proxy", 1);
app.use(bodyParser.json());
app.use(cookieParser());
app.use(cors({ origin: process.env.FRONTEND, credentials: true }));

try {
  await sequelize.authenticate();
  console.log("connection with database has been established successfully");
  await sequelize.sync().then(() => console.log("synced with tables"));
} catch (error) {
  console.log("unable to connect. error details:", error);
  process.exit(1);
}
app.use("/api", apiLimiter);
app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    const origin = req.headers.origin;
    if (origin && origin !== process.env.FRONTEND) {
      return res.status(403).json({ message: "Bad origin." });
    }
  }
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/invoices", verifyToken, invoiceRoutes);
app.use("/api/trailers", verifyToken, trailerRoutes);
app.use("/api/drivers", verifyToken, driverRoutes);
app.use("/api/clients", verifyToken, clientRoutes);
app.use("/api/transport-firms", verifyToken, transportFirmRoutes);
app.use("/api/addresses", verifyToken, addressRoutes);
app.listen(process.env.PORT || 5000, () => {
  console.log(`Server Running on the port: ${process.env.PORT || 5000}`);
});
