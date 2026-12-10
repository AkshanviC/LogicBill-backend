const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
export const COOKIE_NAME = "token";

const isProd = process.env.NODE_ENV === "production";

// If frontend and API are on different *sites* in production (not just different subdomains),
// SameSite must be "none" (requires secure: true). Same-site (e.g. app.x.com + api.x.com) can stay "lax".
const baseOptions = {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === "true"
    : isProd,
  sameSite: process.env.COOKIE_SAMESITE || "lax",
  path: "/",
};

export const setAuthCookie = (res, token) =>
  res.cookie(COOKIE_NAME, token, { ...baseOptions, maxAge: SEVEN_DAYS_MS });

export const clearAuthCookie = (res) =>
  res.clearCookie(COOKIE_NAME, baseOptions);
