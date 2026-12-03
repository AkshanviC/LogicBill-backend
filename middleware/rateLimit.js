import rateLimit from "express-rate-limit";

const handler = (message) => (req, res) => res.status(429).json({ message });

// Brute-force protection: 10 failed attempts / 15 min / IP (successful logins don't count)
export const signinLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: handler("Too many login attempts. Try again in 15 minutes."),
});

// Account creation: 20 / hour / IP (admin-only anyway, this limits a stolen admin session)
export const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: handler("Too many accounts created. Try again later."),
});

// Light global cap for the rest of the API (PDF generation is expensive: puppeteer)
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: handler("Too many requests. Slow down."),
});

// Stricter cap for the puppeteer endpoints
export const pdfLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: handler("Too many PDF requests. Try again in a minute."),
});
