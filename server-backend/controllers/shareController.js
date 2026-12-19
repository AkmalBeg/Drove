import crypto from "node:crypto";
import Share from "../models/Share.js";
import User from "../models/User.js";
import Folder from "../models/Folder.js";
import File from "../models/File.js";
import AppError from "../utils/AppError.js";
import { findOwnedFile, findOwnedFolder } from "../utils/lookup.js";
import { getBreadcrumbs } from "../utils/folderTree.js";
import { hasUserAccess, hasLinkAccess } from "../utils/access.js";
import { sendFile } from "../utils/sendFile.js";

const MODELS = { file: "File", folder: "Folder" };

const folderContents = async (folder) => {
  const [folders, files] = await Promise.all([
    Folder.find({ parent: folder._id, isTrashed: false }).sort({ name: 1 }),
    File.find({ folder: folder._id, isTrashed: false }).sort({ name: 1 }),
  ]);
  return { folders, files };
};

// ---------- owner actions ----------

// Body: { resourceType: "file" | "folder", resourceId, email? }
// With an email the item is shared with that user, without one a public link is created.
export const createShare = async (req, res) => {
  const { resourceType, resourceId, email } = req.body;
  const owner = req.user._id;

  const type = MODELS[resourceType];
  if (!type || !resourceId) throw new AppError("resourceType and resourceId are required", 400);

  if (type === "File") await findOwnedFile(resourceId, owner);
  else await findOwnedFolder(resourceId, owner);

  if (email) {
    const target = await User.findOne({ email: email.toLowerCase().trim() });
    if (!target) throw new AppError("No user found with that email", 404);
    if (target._id.equals(owner)) throw new AppError("You can't share with yourself", 400);

    const share = await Share.findOneAndUpdate(
      { owner, resourceType: type, resource: resourceId, sharedWith: target._id },
      {},
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    return res.status(201).json({ share });
  }

  // Reuse the existing public link for this item if there is one
  let share = await Share.findOne({
    owner,
    resourceType: type,
    resource: resourceId,
    token: { $ne: null },
  });
  if (!share) {
    share = await Share.create({
      owner,
      resourceType: type,
      resource: resourceId,
      token: crypto.randomBytes(24).toString("hex"),
    });
  }
  res.status(201).json({ share });
};

// Everything I've shared
export const getMyShares = async (req, res) => {
    const shares = await Share.find({
        owner: req.user._id
    }).sort({ createdAt: -1 });

    res.json({ shares });
};

export const revokeShare = async (req, res) => {
  const share = await Share.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!share) throw new AppError("Share not found", 404);
  res.json({ message: "Share removed" });
};

// ---------- shared with me ----------

export const getSharedWithMe = async (req, res) => {
  const shares = await Share.find({ sharedWith: req.user._id })
    .populate("resource")
    .populate("owner", "name email")
    .sort({ createdAt: -1 });

  res.json({ shares: shares.filter((s) => s.resource && !s.resource.isTrashed) });
};

// Browse a folder someone shared with me (or a subfolder of it)
export const getSharedFolder = async (req, res) => {
  const folder = await Folder.findOne({ _id: req.params.id, isTrashed: false });
  if (!folder || !(await hasUserAccess(req.user._id, "Folder", folder))) {
    throw new AppError("Folder not found", 404);
  }

  res.json({
    folder,
    breadcrumbs: await getBreadcrumbs(folder._id),
    ...(await folderContents(folder)),
  });
};

// ---------- public links ----------

// GET /api/share/link/:token            -> the shared file, or the shared folder's contents
// GET /api/share/link/:token?folder=id  -> a subfolder inside a shared folder
export const openLink = async (req, res) => {
  const { token } = req.params;
  const share = await Share.findOne({ token });
  if (!share) throw new AppError("Link not found", 404);

  if (share.resourceType === "File") {
    const file = await File.findOne({ _id: share.resource, isTrashed: false });
    if (!file) throw new AppError("Link not found", 404);
    return res.json({ type: "file", file });
  }

  const folderId = req.query.folder || share.resource;
  const folder = await Folder.findOne({ _id: folderId, isTrashed: false });
  if (!folder || !(await hasLinkAccess(token, "Folder", folder))) {
    throw new AppError("Link not found", 404);
  }

  res.json({ type: "folder", folder, ...(await folderContents(folder)) });
};

export const downloadFromLink = async (req, res) => {
  const { token, fileId } = req.params;

  const file = await File.findOne({ _id: fileId, isTrashed: false });
  if (!file || !(await hasLinkAccess(token, "File", file))) {
    throw new AppError("File not found", 404);
  }

  await sendFile(res, file);
};
