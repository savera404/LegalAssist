import mongoose, { Document, Schema } from "mongoose";

export const EducationSchema = new Schema(
  {
    school: {
      type: String,
      required: true,
    },
    fieldOfStudy: {
      type: String,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
    },
    description: {
      type: String,
    },
  }
);

export const ExperienceSchema = new Schema(
  {
    position: {
      type: String,
      required: true,
    },
    organization: {
      type: String,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
    },
    description: {
      type: String,
    },
  }
);

export interface IEducation {
  _id: mongoose.Types.ObjectId;
  school: string;
  fieldOfStudy: string;
  startDate: Date;
  endDate?: Date;
  description?: string;
}

export interface IExperience {
  _id: mongoose.Types.ObjectId;
  position: string;
  organization: string;
  startDate: Date;
  endDate?: Date;
  description?: string;
}

export interface ILawyerProfile extends Document {
  lawyerId: string;
  bio?: string;
  profilePic?: string;
  coverPic?: string;
  education: IEducation[];
  experience: IExperience[];
}

const LawyerProfileSchema = new Schema<ILawyerProfile>(
  {
    lawyerId: {
      type: String,
      required: true,
      ref: "Lawyer", // or User, depending on your system
    },
    bio: {
      type: String,
    },
    profilePic: {
      type: String,
    },
    coverPic: {
      type: String,
    },
    education: {
      type: [EducationSchema],
      default: [],
    },
    experience: {
      type: [ExperienceSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const LawyerProfile = mongoose.model<ILawyerProfile>(
  "LawyerProfile",
  LawyerProfileSchema
);
