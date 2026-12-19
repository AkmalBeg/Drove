import Share from "../models/Share.js";
import { getBreadcrumbs } from "./folderTree.js";

// A file/folder is covered by a share if the share points at it directly,
// or at any folder above it.
const coverageFilter = async (type, doc) => {
  const startFolder = type === "File" ? doc.folder : doc._id;
  const chain = startFolder ? await getBreadcrumbs(startFolder) : [];

  const or = [{ resourceType: "Folder", resource: { $in: chain.map((f) => f._id) } }];
  if (type === "File") or.push({ resourceType: "File", resource: doc._id });
  return or;
};

// type is "File" or "Folder"
export const hasUserAccess = async (userId, type, doc) =>
  !!(await Share.exists({ sharedWith: userId, $or: await coverageFilter(type, doc) }));

export const hasLinkAccess = async (token, type, doc) =>
  !!(await Share.exists({ token, $or: await coverageFilter(type, doc) }));
