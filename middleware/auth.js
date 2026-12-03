import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../utils/jwt.js";
import { COOKIE_NAME } from "../utils/cookies.js";

export const ROLES = { ADMIN: 1, USER: 2 };

export const verifyToken = (req, res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token)
    return res.status(401).json({ message: "Authentication required." });

  try {
    req.user = jwt.verify(token, JWT_SECRET); // { id, email, role, iat, exp }
    next();
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Session expired."
        : "Invalid session.";
    return res.status(401).json({ message });
  }
};

export const requireRole =
  (...allowed) =>
  (req, res, next) => {
    if (!req.user || !allowed.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: "You do not have permission to do this." });
    }
    next();
  };
