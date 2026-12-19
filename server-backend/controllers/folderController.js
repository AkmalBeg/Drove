import Folder from "../models/Folder.js";
import File from "../models/File.js";
import AppError from "../utils/AppError.js";
import { findOwnedFolder, readParent } from "../utils/lookup.js";
import { getBreadcrumbs, getDescendantFolderIds } from "../utils/folderTree.js";

const assertNameFree = async (owner, parent, name, ignoreId = null) => {
  const clash = await Folder.findOne({
    owner,
    parent,
    name,
    isTrashed: false,
    _id: { $ne: ignoreId },
  });
  if (clash) throw new AppError("A folder with this name already exists here", 409);
};

export const createFolder = async (req, res) => {
  const name = req.body.name?.trim();
  const { value: parent } = readParent(req.body);

  if (!name) throw new AppError("Folder name is required", 400);
  if (parent) await findOwnedFolder(parent, req.user._id);
  await assertNameFree(req.user._id, parent, name);

  const folder = await Folder.create({ name, owner: req.user._id, parent });
  res.status(201).json({ folder });
};

// GET /api/folders?parent_id=<id | null>  -> the folders inside that folder
export const listFolders = async (req, res) => {
  const { value: parent } = readParent(req.query);

  if (parent) await findOwnedFolder(parent, req.user._id);

  const folders = await Folder.find({
    owner: req.user._id,
    parent,
    isTrashed: false,
  }).sort({ name: 1 });

  res.json({ folders });
};

// GET /api/folders/:id -> the folder itself plus its breadcrumb path.
export const getFolder = async (req, res) => {
  const folder = await findOwnedFolder(req.params.id, req.user._id);
  const path = await getBreadcrumbs(folder._id);

  res.json({
    ...folder.toJSON(),
    breadcrumbs: [
      { id: null, name: "My Drive" },
      ...path.map((f) => ({ id: f._id, name: f.name })),
    ],
  });
};

// Rename and/or move
export const updateFolder = async (req, res) => {
  const owner = req.user._id;
  const folder = await findOwnedFolder(req.params.id, owner);

  const newName = req.body.name !== undefined ? req.body.name.trim() : folder.name;
  if (!newName) throw new AppError("Folder name cannot be empty", 400);

  let newParent = folder.parent;
  const moveTo = readParent(req.body);
  if (moveTo.provided) {
    newParent = moveTo.value;

    if (newParent) {
      await findOwnedFolder(newParent, owner);

      // A folder can't be moved into itself or anything inside itself
      const descendants = await getDescendantFolderIds(folder._id, owner);
      const blocked = [folder._id, ...descendants].some((id) => id.equals(newParent));
      if (blocked) throw new AppError("Cannot move a folder into itself", 400);
    }
  }

  await assertNameFree(owner, newParent, newName, folder._id);

  folder.name = newName;
  folder.parent = newParent;
  await folder.save();

  res.json({ folder });
};

// Moves the folder (and everything inside it) to the trash
export const deleteFolder = async (req, res) => {
  const owner = req.user._id;
  const folder = await findOwnedFolder(req.params.id, owner);

  const now = new Date();
  const descendantIds = await getDescendantFolderIds(folder._id, owner);
  const trashed = { isTrashed: true, trashedAt: now, trashedWith: folder._id };

  await Folder.updateMany({ _id: { $in: descendantIds }, isTrashed: false }, trashed);
  await File.updateMany(
    { owner, folder: { $in: [folder._id, ...descendantIds] }, isTrashed: false },
    trashed
  );

  folder.isTrashed = true;
  folder.trashedAt = now;
  folder.trashedWith = null;
  await folder.save();

  res.json({ message: "Folder moved to trash" });
};