import mongoose, { Schema, Document } from "mongoose";
import validator from "validator";

export interface IClient extends Document {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  terms: boolean;
  isSuspended: boolean;
  suspensionReason: string;
  suspendedAt: Date | null;
  suspendedUntil: Date | null;
  warningCount: Number;
}

const clientSchema = new Schema<IClient>(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      minlength: [2, "First name must be at least 2 characters"],
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      minlength: [2, "Last name must be at least 2 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      validate: [validator.isEmail, "Enter a valid email address"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      validate: {
        validator: (val: string) => /^[0-9+\-\s()]{10,}$/.test(val),
        message: "Invalid phone number format",
      },
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
    },
    terms: {
      type: Boolean,
      required: [true, "You must agree to the terms and privacy policy"],
      validate: {
        validator: (val: boolean) => val === true,
        message: "You must agree to the terms and privacy policy",
      },
    },
    isSuspended: { type: Boolean, default: false },
    suspensionReason: { type: String, default: "" },
    suspendedAt: { type: Date, default: null },
    suspendedUntil: { type: Date, default: null },
    warningCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Client = mongoose.model<IClient>("Client", clientSchema);
