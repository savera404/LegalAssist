import mongoose from "mongoose";

// ChatRoom is created only when lawyer accepts consultation.
const chatRoomSchema = new mongoose.Schema(
  {
    consultationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Consultation",
      required: true,
    },

    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },

    lawyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lawyer",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
    lastSeenByClient: Date,
    lastSeenByLawyer: Date,
    isBlocked: {
      type: Boolean,
      default: false,
    },

    blockedBy: {
      type: String,
      ref: "Lawyer",
      default: null,
    },

    blockReason: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

export default mongoose.model("ChatRoom", chatRoomSchema);