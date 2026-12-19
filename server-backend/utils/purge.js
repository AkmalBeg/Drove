import fs from "node:fs";
import File from "../models/File.js";
import Folder from "../models/Folder.js";
import Share from "../models/Share.js";
import User from "../models/User.js";
import { filePathFor } from "../config/storage.js";
import { getDescendantFolderIds } from "./folderTree.js";

const removeFromDisk = (file) =>
  fs.promises.unlink(filePathFor(file.owner, file.storedName)).catch(() => {});

// Permanently deletes a file: disk, database, shares and the owner's storage usage
export const purgeFile = async (file) => {
  await removeFromDisk(file);
  await File.deleteOne({ _id: file._id });
  await Share.deleteMany({ resourceType: "File", resource: file._id });
  await User.updateOne({ _id: file.owner }, { $inc: { storageUsed: -file.size } });
};

// Permanently deletes a folder and everything inside it
export const purgeFolder = async (folder) => {
  const folderIds = [folder._id, ...(await getDescendantFolderIds(folder._id, folder.owner))];
  const files = await File.find({ owner: folder.owner, folder: { $in: folderIds } });

  await Promise.all(files.map(removeFromDisk));

  const freed = files.reduce((sum, f) => sum + f.size, 0);
  await File.deleteMany({ _id: { $in: files.map((f) => f._id) } });
  await Folder.deleteMany({ _id: { $in: folderIds } });
  await Share.deleteMany({
    $or: [
      { resourceType: "Folder", resource: { $in: folderIds } },
      { resourceType: "File", resource: { $in: files.map((f) => f._id) } },
    ],
  });
  await User.updateOne({ _id: folder.owner }, { $inc: { storageUsed: -freed } });
};
