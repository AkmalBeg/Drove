import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

// Reads the JWT from the cookie (or an Authorization: Bearer header) and loads the user
export const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  const token =
    req.cookies?.token || (header?.startsWith("Bearer ") ? header.slice(7) : null);

  if (!token) throw new AppError("Not authenticated", 401);

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  const user = await User.findById(payload.id);
  if (!user) throw new AppError("User no longer exists", 401);

  req.user = user;
  next();
};
