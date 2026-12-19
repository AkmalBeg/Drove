import mongoose from "mongoose";

const fileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 255 },
    // name of the file on disk (the original name is only kept in `name`)
    storedName: { type: String, required: true },
    mimeType: { type: String, default: "application/octet-stream" },
    size: { type: Number, required: true, min: 0 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    folder: { type: mongoose.Schema.Types.ObjectId, ref: "Folder", default: null },
    isTrashed: { type: Boolean, default: false },
    trashedAt: { type: Date, default: null },
    // set when the file was trashed because its folder was trashed
    trashedWith: { type: mongoose.Schema.Types.ObjectId, ref: "Folder", default: null },
  },
  { timestamps: true }
);

fileSchema.index({ owner: 1, folder: 1, isTrashed: 1 });

export default mongoose.model("File", fileSchema);
