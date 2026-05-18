
import mongoose, { Schema, Document } from "mongoose";

export interface IComplaint extends Document {
  subject: string;
  category:
    | "Fraud"
    | "Harassment"
    | "Payment Issue"
    | "No Response"
    | "Misbehavior"
    | "Fake Profile"
    | "Threatening"
    | "Spam"
    | "Case Misconduct"
    | "Other";

  description: string;
  evidenceFiles?: string[];

  // Who created complaint
  createdBy: mongoose.Types.ObjectId;
  createdByType: "Lawyer" | "Client";

  // Against whom complaint submitted
  againstUser: mongoose.Types.ObjectId;
  againstUserType: "Lawyer" | "Client";

  priority?: "Low" | "Medium" | "High";

  status?: "Pending" | "Under Review" | "Resolved" | "Rejected" | "Closed";

  resolvedAt?: Date;
  adminNotes: string
}

const complaintSchema = new Schema<IComplaint>(
  {
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Fraud",
        "Harassment",
        "Payment Issue",
        "No Response",
        "Misbehavior",
        "Fake Profile",
        "Threatening",
        "Spam",
        "Case Misconduct",
        "Other",
      ],
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },

    evidenceFiles: [{ type: String }],

    // Complaint creator
    createdBy: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "createdByType",
    },

    createdByType: {
      type: String,
      required: true,
      enum: ["Lawyer", "Client"],
    },

    // Complaint target
    againstUser: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "againstUserType",
    },

    againstUserType: {
      type: String,
      required: true,
      enum: ["Lawyer", "Client"],
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },

    status: {
      type: String,
      enum: ["Pending", "Under Review", "Resolved", "Rejected", "Closed"],
      default: "Pending",
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    adminNotes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

// Indexes
complaintSchema.index({ createdBy: 1, createdAt: -1 });
complaintSchema.index({ againstUser: 1 });
complaintSchema.index({ status: 1 });

export const Complaint = mongoose.model<IComplaint>(
  "Complaint",
  complaintSchema,
);
