import Folder from "../models/Folder.js";

// All folders nested anywhere below rootId (not including rootId itself)
export const getDescendantFolderIds = async (rootId, ownerId) => {
  const ids = [];
  let frontier = [rootId];

  while (frontier.length) {
    const children = await Folder.find({
      owner: ownerId,
      parent: { $in: frontier },
    }).select("_id");
    frontier = children.map((c) => c._id);
    ids.push(...frontier);
  }

  return ids;
};

// Path from the top-level folder down to folderId, e.g. [Documents, Work, Reports]
export const getBreadcrumbs = async (folderId) => {
  const chain = [];
  let current = folderId;

  while (current) {
    const folder = await Folder.findById(current).select("name parent");
    if (!folder) break;
    chain.unshift({ _id: folder._id, name: folder.name });
    current = folder.parent;
  }

  return chain;
};
