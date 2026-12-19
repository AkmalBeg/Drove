import Folder from "../models/Folder.js";
import File from "../models/File.js";
import AppError from "./AppError.js";

// Find a folder owned by the user. Pass { trashed: true } to look in the trash instead.
export const findOwnedFolder = async (id, owner, { trashed = false } = {}) => {
  const folder = await Folder.findOne({ _id: id, owner, isTrashed: trashed });
  if (!folder) throw new AppError("Folder not found", 404);
  return folder;
};

export const findOwnedFile = async (id, owner, { trashed = false } = {}) => {
  const file = await File.findOne({ _id: id, owner, isTrashed: trashed });
  if (!file) throw new AppError("File not found", 404);
  return file;
};

// Treats "root", "null", "" and undefined as "no parent"
export const normalizeId = (value) =>
  !value || value === "root" || value === "null" ? null : value;

// Reads the parent folder from a request body or query.
// `provided` tells apart "not sent" (leave it alone) from "sent as root" (move to root).
export const readParent = (source = {}) => {
  const key = ["parent_id", "folder_id", "target_parent", "target_folder", "parent", "folder"].find(
    (k) => source[k] !== undefined
  );
  return { provided: key !== undefined, value: key ? normalizeId(source[key]) : null };
};