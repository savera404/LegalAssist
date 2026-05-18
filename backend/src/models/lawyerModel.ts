import mongoose, { Schema, Document } from "mongoose";

export interface ILawyer extends Document {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  city: string;
  email: string;
  cnicNumber: string;
  licenseNumber: string;
  experience: string;
  practiceArea: string;
  password: string;
  cnicPicture: string;
  licensePicture: string;
  terms: boolean;
  profileId?:
    | mongoose.Types.ObjectId
    | {
        _id: string;
        profilePic?: string;
      };
  isVerified: boolean;
  isSuspended: boolean;
  suspensionReason: string;
  suspendedAt: Date | null;
  suspendedUntil: Date | null;
  warningCount: Number;
}

const lawyerSchema = new Schema<ILawyer>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    phoneNumber: { type: String, required: true },
    city: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    cnicNumber: { type: String, required: true },
    licenseNumber: { type: String, required: true },
    experience: { type: String, required: true },
    practiceArea: { type: String, required: true },
    password: { type: String, required: true },
    cnicPicture: { type: String, required: true },
    licensePicture: { type: String, required: true },
    terms: { type: Boolean, required: true },
    profileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LawyerProfile",
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isSuspended: { type: Boolean, default: false },
    suspensionReason: { type: String, default: "" },
    suspendedAt: { type: Date, default: null },
    suspendedUntil: { type: Date, default: null },
    warningCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Lawyer = mongoose.model<ILawyer>("Lawyer", lawyerSchema);
