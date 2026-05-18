import mongoose, { Schema, Document } from "mongoose";

export interface IComment extends Document {
  commentText: string;
  postId: mongoose.Types.ObjectId;
  commentedBy: mongoose.Types.ObjectId;
  userType: "Lawyer" | "Client";
}

const commentSchema = new Schema<IComment>(
  {
    commentText: { type: String, required: true },

    postId: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true
    },

    commentedBy: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "userType"
    },

    userType: {
      type: String,
      required: true,
      enum: ["Lawyer", "Client"]
    }
  },
  { timestamps: true }
);

export const Comment =  mongoose.model<IComment>("Comment", commentSchema);
