import { signInService, signUpService } from "../services/authServices.js";
import { setAuthCookie, clearAuthCookie } from "../utils/cookies.js";
import { ROLES } from "../middleware/auth.js";

export const signUp = async (req, res) => {
  try {
    const { name, email, mobile, password, role } = req.body;

    if (!name || !email || !mobile || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }
    if (String(password).length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters." });
    }
    const roleId = role === undefined ? 2 : Number(role);
    if (![1, 2].includes(roleId)) {
      return res.status(400).json({ message: "Invalid role." });
    }

    const result = await signUpService({
      name,
      email,
      mobile,
      password,
      role: roleId,
    });
    return res
      .status(201)
      .json({ message: "Account created successfully.", user: result });
  } catch (error) {
    if (error.message === "EMAIL_EXISTS") {
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }
    if (error.message === "MOBILE_EXISTS") {
      return res.status(409).json({
        message: "An account with this mobile number already exists.",
      });
    }
    console.error("[signUp] Unexpected error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const signIn = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const result = await signInService({ email, password });
    setAuthCookie(res, result.token);
    // Token is NOT returned in the body any more; only the user profile
    return res
      .status(200)
      .json({ message: "Signed in successfully.", user: result.user });
  } catch (error) {
    if (
      error.message === "USER_NOT_FOUND" ||
      error.message === "INVALID_PASSWORD"
    ) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    console.error("[signIn] Unexpected error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const signOut = (req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({ message: "Signed out." });
};

// Lets the frontend ask "who am I?" on page load. The cookie is invisible to JS.
export const me = (req, res) => {
  const { id, email, role } = req.user;
  return res.status(200).json({ user: { id, email, role } });
};
