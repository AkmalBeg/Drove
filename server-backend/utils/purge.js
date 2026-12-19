
import { del } from "@vercel/blob";
import File from "../models/File.js";
import Folder from "../models/Folder.js";
import Share from "../models/Share.js";
import User from "../models/User.js";
import { getDescendantFolderIds } from "./folderTree.js";

// Permanently delete a file from private Blob storage
const removeFromBlob = async (file) => {
  await del(file.storedName, { access: "private" });
};

// Permanently deletes a file and its related database records
export const purgeFile = async (file) => {
  await removeFromBlob(file);

  await File.deleteOne({ _id: file._id });

  await Share.deleteMany({
    resourceType: "File",
    resource: file._id,
  });

  await User.updateOne(
    { _id: file.owner },
    { $inc: { storageUsed: -file.size } }
  );
};

// Permanently deletes a folder and everything inside it
export const purgeFolder = async (folder) => {
  const folderIds = [
    folder._id,
    ...(await getDescendantFolderIds(folder._id, folder.owner)),
  ];

  const files = await File.find({
    owner: folder.owner,
    folder: { $in: folderIds },
  });

  // Delete actual files from Blob first
  await Promise.all(files.map(removeFromBlob));

  const freed = files.reduce((sum, file) => sum + file.size, 0);

  await File.deleteMany({
    _id: { $in: files.map((file) => file._id) },
  });

  await Folder.deleteMany({
    _id: { $in: folderIds },
  });

  await Share.deleteMany({
    $or: [
      { resourceType: "Folder", resource: { $in: folderIds } },
      { resourceType: "File", resource: { $in: files.map((file) => file._id) } },
    ],
  });

  await User.updateOne(
    { _id: folder.owner },
    { $inc: { storageUsed: -freed } }
  );
};
