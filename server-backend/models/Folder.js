import mongoose from "mongoose";

const folderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 255 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // null means the folder sits at the root
    parent: { type: mongoose.Schema.Types.ObjectId, ref: "Folder", default: null },
    isTrashed: { type: Boolean, default: false },
    trashedAt: { type: Date, default: null },
    // set when the folder was trashed because an ancestor was trashed
    trashedWith: { type: mongoose.Schema.Types.ObjectId, ref: "Folder", default: null },
  },
  { timestamps: true }
);

folderSchema.index({ owner: 1, parent: 1, isTrashed: 1 });

export default mongoose.model("Folder", folderSchema);
