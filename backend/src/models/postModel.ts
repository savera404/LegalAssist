import mongoose, { Schema, Document } from "mongoose";

export interface IPost extends Document {
  description: string;
  images?: string[];
  createdBy: mongoose.Types.ObjectId;
  userType: "Lawyer" | "Client";
  isAnonymous?: boolean;
}

const postSchema = new Schema<IPost>(
  {
    description: { type: String, required: true },
    images: [{ type: String }],

    createdBy: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "userType"
    },

    userType: {
      type: String,
      required: true,
      enum: ["Lawyer", "Client"]
    },
    isAnonymous: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export const Post = mongoose.model<IPost>("Post", postSchema);