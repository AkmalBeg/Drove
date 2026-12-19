import crypto from "node:crypto";
import { put, del } from "@vercel/blob";
import File from "../models/File.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { STORAGE_LIMIT } from "../config/storage.js";
import { findOwnedFolder, findOwnedFile, normalizeId } from "../utils/lookup.js";
import { sendFile } from "../utils/sendFile.js";
import { hasUserAccess } from "../utils/access.js";

export const uploadFiles = async (req, res) => {
  const uploaded = req.files || [];
  if (!uploaded.length) {
    throw new AppError("No files uploaded", 400);
  }

  const total = uploaded.reduce((sum, f) => sum + f.size, 0);
  let reserved = false;
  const uploadedBlobs = [];

  try {
    const folder = normalizeId(req.body.folder);
    if (folder) await findOwnedFolder(folder, req.user._id);

    const user = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        storageUsed: { $lte: STORAGE_LIMIT - total },
      },
      { $inc: { storageUsed: total } },
      { returnDocument: "after" }
    );

    if (!user) {
      throw new AppError("Storage limit exceeded", 413);
    }

    reserved = true;

    const filesData = [];

    for (const f of uploaded) {
      const safeName = f.originalname.replace(/[^\w.-]/g, "_");
      const pathname = `${req.user._id}/${crypto.randomUUID()}-${safeName}`;

      const blob = await put(pathname, f.buffer, {
        access: "private",
        contentType: f.mimetype,
      });

      uploadedBlobs.push(blob.pathname);

      filesData.push({
        name: f.originalname,
        storedName: blob.pathname,
        mimeType: f.mimetype,
        size: f.size,
        owner: req.user._id,
        folder,
      });
    }

    const files = await File.insertMany(filesData);

    res.status(201).json({
      files,
      storageUsed: user.storageUsed,
    });
  } catch (error) {
    if (uploadedBlobs.length) {
      await Promise.all(
        uploadedBlobs.map((pathname) =>
          del(pathname, { access: "private" }).catch(() => {})
        )
      );
    }

    if (reserved) {
      await User.updateOne(
        { _id: req.user._id },
        { $inc: { storageUsed: -total } }
      );
    }

    throw error;
  }
};


export const getFiles = async (req, res) => {
  const folder = normalizeId(req.query.folder);
  const files = await File.find({ owner: req.user._id, folder, isTrashed: false }).sort({ name: 1 });
  res.json({ files });
};

const sendAccessibleFile = async (req, res, options) => {
  const file = await File.findOne({ _id: req.params.id, isTrashed: false });
  if (!file) throw new AppError("File not found", 404);

  const isOwner = file.owner.equals(req.user._id);
  if (!isOwner && !(await hasUserAccess(req.user._id, "File", file))) {
    throw new AppError("File not found", 404);
  }

  await sendFile(res, file, options);
};

export const downloadFile = (req, res) => sendAccessibleFile(req, res);

// Shown inside the browser (images, PDFs, video) instead of downloading
export const previewFile = (req, res) => sendAccessibleFile(req, res, { inline: true });

// Rename and/or move
// Rename and/or move
export const updateFile = async (req, res) => {
  const file = await findOwnedFile(req.params.id, req.user._id);

  if (req.body.name !== undefined) {
    const name = req.body.name.trim();

    if (!name) {
      throw new AppError("File name cannot be empty", 400);
    }

    const existingFile = await File.findOne({
      owner: req.user._id,
      folder: file.folder,
      name,
      isTrashed: false,
      _id: { $ne: file._id },
    });

    if (existingFile) {
      throw new AppError("A file with this name already exists here", 409);
    }

    file.name = name;
  }

  if (req.body.folder !== undefined) {
    const folder = normalizeId(req.body.folder);

    if (folder) {
      await findOwnedFolder(folder, req.user._id);
    }

    file.folder = folder;
  }

  await file.save();

  res.json({ file });
};

// Moves the file to the trash
export const deleteFile = async (req, res) => {
  const file = await findOwnedFile(req.params.id, req.user._id);

  file.isTrashed = true;
  file.trashedAt = new Date();
  file.trashedWith = null;
  await file.save();

  res.json({ message: "File moved to trash" });
};
