import mongoose from "mongoose";

// A share is either with a specific user (sharedWith) or a public link (token).
// Shares are view/download only.
const shareSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    resourceType: { type: String, enum: ["File", "Folder"], required: true },
    resource: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "resourceType",
    },
    sharedWith: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    token: { type: String, default: null },
  },
  { timestamps: true }
);

shareSchema.index({ sharedWith: 1 });
shareSchema.index({ token: 1 }, { unique: true, sparse: true });
shareSchema.index({ resource: 1 });

export default mongoose.model("Share", shareSchema);
