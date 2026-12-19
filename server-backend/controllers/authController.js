import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { STORAGE_LIMIT } from "../config/storage.js";

const isProd = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const sendAuth = (res, user, status = 200) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie("token", token, cookieOptions);
  res.status(status).json({ user: publicUser(user) });
};

const publicUser = (user) => ({ ...user.toJSON(), storageLimit: STORAGE_LIMIT });

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name?.trim() || !email?.trim() || !password) {
    throw new AppError("Name, email and password are required", 400);
  }
  if (password.length < 6) {
    throw new AppError("Password must be at least 6 characters", 400);
  }

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) throw new AppError("Email is already registered", 409);

  const hashed = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: hashed });

  sendAuth(res, user, 201);
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) throw new AppError("Email and password are required", 400);

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  const valid = user && (await bcrypt.compare(password, user.password));
  if (!valid) throw new AppError("Invalid email or password", 401);

  sendAuth(res, user);
};

export const logout = (req, res) => {
  res.clearCookie("token", { ...cookieOptions, maxAge: undefined });
  res.json({ message: "Logged out" });
};

export const getMe = (req, res) => {
  res.json({ user: publicUser(req.user) });
};
