import mongoose, { Schema, Document } from "mongoose";

export interface ILike extends Document {
  postId: mongoose.Types.ObjectId;
  likedBy: mongoose.Types.ObjectId;
  userType: "Lawyer" | "Client";
}

const likeSchema = new Schema<ILike>(
  {
    postId: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true
    },

    likedBy: {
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

// Prevent same user from liking same post multiple times
likeSchema.index({ postId: 1, likedBy: 1, userType: 1 }, { unique: true });

export const Like = mongoose.model<ILike>("Like", likeSchema);
