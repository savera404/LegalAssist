import { Request, Response, NextFunction } from "express";
import asyncErrorHandler from "../utils/asyncErrorHandler";
import {CustomError} from "../utils/customError";
import {LawyerProfile} from "../models/lawyerProfileModel";
import {Lawyer} from "../models/lawyerModel";
import fs from "fs";
import path from "path";

// Create an empty lawyer profile for a new lawyer (backup/manual creation)
export const createLawyerProfile = asyncErrorHandler(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { id } = (req as any).user;

    // Check if profile already exists
    const exists = await LawyerProfile.findOne({ lawyerId: id });
    if (exists) {
      return res.status(200).json({
        success: true,
        message: "Profile already exists",
        profile: exists
      });
    }

    // Create empty profile - let Mongoose handle _id automatically
    const profile = await LawyerProfile.create({
      lawyerId: id,
      bio: "",          // empty
      profilePic: "",   // empty
      coverPic: "",     // empty
    });

    return res.status(201).json({
      success: true,
      message: "Profile created successfully",
      profile
    });
  }
);

export const getLawyerProfile = asyncErrorHandler(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { id } = (req as any).user;

    console.log("[GET PROFILE] Fetching profile for lawyer ID:", id);

    let profile = await LawyerProfile.findOne({
      lawyerId: id,
    });

    // If profile doesn't exist, create empty profile
    if (!profile) {
      console.log(
        "[GET PROFILE] Profile not found, creating new empty profile...",
      );

      profile = await LawyerProfile.create({
        lawyerId: id,
        bio: "",
        profilePic: "",
        coverPic: "",
      });

      console.log("[GET PROFILE] New profile created:", profile._id);
    }

    // Fetch lawyer details
    const lawyer = await Lawyer.findById(id).select(
      "firstName lastName email phoneNumber city",
    );

    const profileData = profile.toObject();

    const profileWithLawyerData = {
      ...profileData,

      lawyerName: lawyer ? `${lawyer.firstName} ${lawyer.lastName}` : undefined,

      email: lawyer?.email || "",
      phoneNumber: lawyer?.phoneNumber || "",
      city: lawyer?.city || "",
    };

    res.status(200).json({
      success: true,
      profile: profileWithLawyerData,
    });
  },
);


export const getLawyerProfileByUserId = asyncErrorHandler(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { userId } = req.params;

    console.log(
      "[GET PROFILE BY USERID] Fetching profile for lawyer ID:",
      userId,
    );

    // Fetch lawyer basic info
    const lawyer = await Lawyer.findById(userId).select(
      "firstName lastName email phoneNumber city",
    );

    if (!lawyer) {
      return res.status(404).json({
        success: false,
        message: "Lawyer not found",
      });
    }

    const lawyerName = `${lawyer.firstName} ${lawyer.lastName}`;

    // Fetch profile
    const profile = await LawyerProfile.findOne({
      lawyerId: userId,
    });

    // If no profile exists
    if (!profile) {
      return res.status(200).json({
        success: true,
        profile: {
          lawyerId: userId,
          bio: "",
          profilePic: "",
          coverPic: "",
          education: [],
          experience: [],
          lawyerName,

          // lawyer model data
          email: lawyer.email,
          phoneNumber: lawyer.phoneNumber,
          city: lawyer.city,
        },
      });
    }

    const profileData = profile.toObject();

    return res.status(200).json({
      success: true,
      profile: {
        ...profileData,
        lawyerName,

        // lawyer model data
        email: lawyer.email,
        phoneNumber: lawyer.phoneNumber,
        city: lawyer.city,
      },
    });
  },
);

//add education
export const addEducation = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;
    const { school, fieldOfStudy, startDate, endDate, description } = req.body;

    if (!school || !fieldOfStudy || !startDate) {
      return next(new CustomError("Required education fields missing", 400));
    }

    const profile = await LawyerProfile.findOne({ lawyerId: id });
    if (!profile) {
      return next(new CustomError("Lawyer profile not found", 404));
    }

    profile.education.push({
      school,
      fieldOfStudy,
      startDate,
      endDate,
      description,
    } as any);

    await profile.save();

    res.status(201).json({
      success: true,
      education: profile.education,
    });
  }
);

//update education
export const updateEducation = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;
    const { eduId } = req.params;

    const profile = await LawyerProfile.findOne({
      lawyerId: id,
      "education._id": eduId,
    });

    if (!profile) {
      return next(new CustomError("Education not found", 404));
    }

    const education = profile.education.find(e => e._id.toString() === eduId);
    if (!education) {
      return next(new CustomError("Education not found", 404));
    }
    
    Object.assign(education, req.body);

    await profile.save();

    res.status(200).json({
      success: true,
      education,
    });
  }
);

//delete education
export const deleteEducation = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;
    const { eduId } = req.params;

    const profile = await LawyerProfile.findOne({ lawyerId: id });
    if (!profile) {
      return next(new CustomError("Lawyer profile not found", 404));
    }

    const beforeCount = profile.education.length;
    profile.education = profile.education.filter(e => e._id.toString() !== eduId);

    if (beforeCount === profile.education.length) {
      return next(new CustomError("Education not found", 404));
    }

    await profile.save();

    res.status(200).json({
      success: true,
      message: "Education removed successfully",
    });
  }
);

//add experience
export const addExperience = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;
    const { position, organization, startDate, endDate, description } = req.body;

    if (!position || !organization || !startDate) {
      return next(new CustomError("Required experience fields missing", 400));
    }

    const profile = await LawyerProfile.findOne({ lawyerId: id });
    if (!profile) {
      return next(new CustomError("Lawyer profile not found", 404));
    }

    profile.experience.push({
      position,
      organization,
      startDate,
      endDate,
      description,
    } as any);

    await profile.save();

    res.status(201).json({
      success: true,
      experience: profile.experience,
    });
  }
);

//update experience
export const updateExperience = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;
    const { expId } = req.params;

    const profile = await LawyerProfile.findOne({
      lawyerId: id,
      "experience._id": expId,
    });

    if (!profile) {
      return next(new CustomError("Experience not found", 404));
    }

    const experience = profile.experience.find(e => e._id.toString() === expId);
    if (!experience) {
      return next(new CustomError("Experience not found", 404));
    }
    
    Object.assign(experience, req.body);

    await profile.save();

    res.status(200).json({
      success: true,
      experience,
    });
  }
);

//delete experience
export const deleteExperience = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;
    const { expId } = req.params;

    const profile = await LawyerProfile.findOne({ lawyerId: id });
    if (!profile) {
      return next(new CustomError("Lawyer profile not found", 404));
    }

    const beforeCount = profile.experience.length;
    profile.experience = profile.experience.filter(e => e._id.toString() !== expId);

    if (beforeCount === profile.experience.length) {
      return next(new CustomError("Experience not found", 404));
    }

    await profile.save();

    res.status(200).json({
      success: true,
      message: "Experience removed successfully",
    });
  }
);

//add bio
export const addBio = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;
    const { bio } = req.body;

    if (!bio) {
      return next(new CustomError("Bio is required", 400));
    }

    const profile = await LawyerProfile.findOne({ lawyerId: id });
    if (!profile) {
      return next(new CustomError("Lawyer profile not found", 404));
    }

    if (profile.bio) {
      return next(new CustomError("Bio already exists, use update instead", 400));
    }

    profile.bio = bio;
    await profile.save();

    res.status(201).json({
      success: true,
      bio: profile.bio,
    });
  }
);

//update bio
export const updateBio = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;
    const { bio } = req.body;

    if (!bio) {
      return next(new CustomError("Bio is required", 400));
    }

    const profile = await LawyerProfile.findOne({ lawyerId: id });
    if (!profile) {
      return next(new CustomError("Lawyer profile not found", 404));
    }

    profile.bio = bio;
    await profile.save();

    res.status(200).json({
      success: true,
      bio: profile.bio,
    });
  }
);

//add profile image
export const addProfileImage = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;
    
    if (!req.file) {
      return next(new CustomError("Profile image is required", 400));
    }

    const profile = await LawyerProfile.findOne({ lawyerId: id });
    if (!profile) {
      return next(new CustomError("Lawyer profile not found", 404));
    }

    if (profile.profilePic) {
      return next(
        new CustomError("Profile image already exists, use update instead", 400)
      );
    }

    // Store the relative path from public directory
    const profilePicPath = req.file.filename;
    profile.profilePic = profilePicPath;
    await profile.save();

    res.status(201).json({
      success: true,
      profilePic: profile.profilePic,
    });
  }
);

//update profile image
export const updateProfileImage = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;
    
    if (!req.file) {
      return next(new CustomError("Profile image is required", 400));
    }

    const profile = await LawyerProfile.findOne({ lawyerId: id });
    if (!profile) {
      return next(new CustomError("Lawyer profile not found", 404));
    }

    // Delete old image if it exists
    if (profile.profilePic) {
      const oldImagePath = path.join(__dirname, "../../public", profile.profilePic);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }

    // Store the new image path
    const profilePicPath = req.file.filename;
    profile.profilePic = profilePicPath;
    await profile.save();

    res.status(200).json({
      success: true,
      profilePic: profile.profilePic,
    });
  }
);

//delete profile image
export const deleteProfileImage = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;

    const profile = await LawyerProfile.findOne({ lawyerId: id });
    if (!profile) {
      return next(new CustomError("Lawyer profile not found", 404));
    }

    if (!profile.profilePic) {
      return next(new CustomError("Profile image does not exist", 400));
    }

    // Delete image from storage
    const imagePath = path.join(__dirname, "../../public", profile.profilePic);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    // Remove reference from DB
    profile.profilePic = undefined;
    await profile.save();

    res.status(200).json({
      success: true,
      message: "Profile image deleted successfully",
    });
  }
);

//add cover image
export const addCoverImage = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;
    
    if (!req.file) {
      return next(new CustomError("Cover image is required", 400));
    }

    const profile = await LawyerProfile.findOne({ lawyerId: id });
    if (!profile) {
      return next(new CustomError("Lawyer profile not found", 404));
    }

    if (profile.coverPic) {
      return next(
        new CustomError("Cover image already exists, use update instead", 400)
      );
    }

    // Store the relative path from public directory
    const coverPicPath = req.file.filename;
    profile.coverPic = coverPicPath;
    await profile.save();

    res.status(201).json({
      success: true,
      coverPic: profile.coverPic,
    });
  }
);

//update cover image
export const updateCoverImage = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;
    
    if (!req.file) {
      return next(new CustomError("Cover image is required", 400));
    }

    const profile = await LawyerProfile.findOne({ lawyerId: id });
    if (!profile) {
      return next(new CustomError("Lawyer profile not found", 404));
    }

    // Delete old image if it exists
    if (profile.coverPic) {
      const oldImagePath = path.join(__dirname, "../../public", profile.coverPic);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }

    // Store the new image path
    const coverPicPath = req.file.filename;
    profile.coverPic = coverPicPath;
    await profile.save();

    res.status(200).json({
      success: true,
      coverPic: profile.coverPic,
    });
  }
);

//delete cover image
export const deleteCoverImage = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = (req as any).user;

    const profile = await LawyerProfile.findOne({ lawyerId: id });
    if (!profile) {
      return next(new CustomError("Lawyer profile not found", 404));
    }

    if (!profile.coverPic) {
      return next(new CustomError("Cover image does not exist", 400));
    }

    // Delete image from storage
    const imagePath = path.join(__dirname, "../../public", profile.coverPic);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    // Remove reference from DB
    profile.coverPic = undefined;
    await profile.save();

    res.status(200).json({
      success: true,
      message: "Cover image deleted successfully",
    });
  }
);


//fetch all lawyers for client
// Get all verified lawyers with profile details
export const getAllVerifiedLawyers = asyncErrorHandler(async(_req:Request, res:Response, next:NextFunction) => {
  const lawyers = await Lawyer.find({ isVerified: true })
    .select(
      "_id firstName lastName email city phoneNumber practiceArea profileId",
    )
    .populate({
      path: "profileId",
      select: "bio profilePic",
    })
    .lean();

  if(!lawyers || lawyers.length === 0) {
    return next(new CustomError("No verified lawyers found", 404));
  }

  const formattedLawyers = lawyers.map((lawyer: any) => ({
    id: lawyer._id,
    firstName: lawyer.firstName,
    lastName: lawyer.lastName,
    email: lawyer.email,
    city: lawyer.city,
    phoneNumber: lawyer.phoneNumber,
    practiceArea: lawyer.practiceArea,
    bio: lawyer.profileId?.bio || "",
    profilePhoto: lawyer.profileId?.profilePic || "",
  }));

  res.status(200).json({
    success: true,
    count: formattedLawyers.length,
    lawyers: formattedLawyers,
  });
})