
import Folder from "../models/Folder.js";
import File from "../models/File.js";
import AppError from "../utils/AppError.js";
import { findOwnedFolder, findOwnedFile } from "../utils/lookup.js";
import { purgeFile, purgeFolder } from "../utils/purge.js";

const notTrashed = {
  isTrashed: false,
  trashedAt: null,
  trashedWith: null,
};

// Only directly deleted items appear in the trash list
const trashRoots = (owner) => ({
  owner,
  isTrashed: true,
  trashedWith: null,
});

// Get all trash items
export const getTrash = async (req, res) => {
  const owner = req.user._id;

  const [folders, files] = await Promise.all([
    Folder.find(trashRoots(owner)).sort({ trashedAt: -1 }),
    File.find(trashRoots(owner)).sort({ trashedAt: -1 }),
  ]);

  res.json({ folders, files });
};

// Resolve original parent folder.
// If parent no longer exists or is trashed, restore to root.
const resolveParent = async (parentId, owner) => {
  if (!parentId) return null;

  const parent = await Folder.findOne({
    _id: parentId,
    owner,
    isTrashed: false,
  });

  return parent ? parent._id : null;
};

// Restore file or folder
export const restoreItem = async (req, res) => {
  const { type, id } = req.params;
  const owner = req.user._id;

  if (type === "file") {
    const file = await findOwnedFile(id, owner, { trashed: true });

    file.folder = await resolveParent(file.folder, owner);
    file.set(notTrashed);

    await file.save();

    return res.json({
      message: "File restored successfully",
      file,
    });
  }

  if (type === "folder") {
    const folder = await findOwnedFolder(id, owner, { trashed: true });

    folder.parent = await resolveParent(folder.parent, owner);
    folder.set(notTrashed);

    await folder.save();

    // Restore everything that was deleted with this folder
    await Folder.updateMany(
      { owner, trashedWith: folder._id },
      { $set: notTrashed }
    );

    await File.updateMany(
      { owner, trashedWith: folder._id },
      { $set: notTrashed }
    );

    return res.json({
      message: "Folder restored successfully",
      folder,
    });
  }

  throw new AppError("Type must be 'file' or 'folder'", 400);
};

// Permanently delete a file or folder
export const deletePermanently = async (req, res) => {
  const { type, id } = req.params;
  const owner = req.user._id;

  if (type === "file") {
    const file = await findOwnedFile(id, owner, { trashed: true });
    await purgeFile(file);
  } else if (type === "folder") {
    const folder = await findOwnedFolder(id, owner, { trashed: true });
    await purgeFolder(folder);
  } else {
    throw new AppError("Type must be 'file' or 'folder'", 400);
  }

  res.json({
    message: "Deleted permanently",
  });
};

// Empty entire trash
export const emptyTrash = async (req, res) => {
  const owner = req.user._id;

  // Delete root folders first; purgeFolder should handle descendants.
  const folders = await Folder.find(trashRoots(owner));

  for (const folder of folders) {
    await purgeFolder(folder);
  }

  // Delete any remaining root-level trashed files
  const files = await File.find(trashRoots(owner));

  for (const file of files) {
    await purgeFile(file);
  }

  res.json({
    message: "Trash emptied successfully",
  });
};
