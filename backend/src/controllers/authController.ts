import { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import { Client } from "../models/clientModel";
import { Lawyer } from "../models/lawyerModel";
import { LawyerProfile } from "../models/lawyerProfileModel";
import { clientSignupSchema } from "../validators/clientValidation";
import { lawyerSignupSchema } from "../validators/lawyerValidation";
import { CustomError } from "../utils/customError";
import asyncErrorHandler from "../utils/asyncErrorHandler";
import { generateToken } from "../utils/signToken";
import jwt, { JwtPayload } from "jsonwebtoken";
import mongoose from "mongoose";

// Define the structure of the decoded token
interface DecodedToken extends JwtPayload {
  id: string;
  role: "client" | "lawyer" | "admin";
}

// REGISTER CLIENT

export const registerClient = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const validationResult = clientSignupSchema.safeParse(req.body);

    if (!validationResult.success) {
      return next(
        new CustomError(
          `Validation failed: ${validationResult.error.issues.map((i) => i.message).join(", ")}`,
          400,
        ),
      );
    }

    const parsedData = validationResult.data;

    const existing = await Client.findOne({ email: parsedData.email });
    if (existing) {
      return next(new CustomError("Email already registered", 400));
    }

    const hashedPassword = await bcrypt.hash(parsedData.password, 10);

    const newClient = new Client({
      ...parsedData,
      password: hashedPassword,
    });

    await newClient.save();

    // Generate token for the newly registered client
    const fullName =
      `${newClient.firstName} ${newClient.lastName || ""}`.trim();
    const token = generateToken(
      (newClient as any)._id.toString(),
      "client",
      fullName,
    );

    res.status(201).json({
      success: true,
      message: "Client registered successfully",
      token,
      data: {
        id: newClient._id,
        name: fullName,
        email: newClient.email,
        role: "client",
      },
    });
  },
);

// REGISTER LAWYER

export const registerLawyer = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    // Debug logging
    console.log("Request body:", req.body);
    console.log("Request files:", req.files);

    const cnicPicture =
      req.files && (req.files as any)["cnicPicture"]?.[0]?.path;
    const licensePicture =
      req.files && (req.files as any)["licensePicture"]?.[0]?.path;

    console.log("Extracted cnicPicture:", cnicPicture);
    console.log("Extracted licensePicture:", licensePicture);

    const formData = {
      ...req.body,
      cnicPicture,
      licensePicture,
      terms: req.body.terms === "true" || req.body.terms === true,
    };

    console.log("Form data for validation:", formData);

    const validationResult = lawyerSignupSchema.safeParse(formData);
    if (!validationResult.success) {
      return next(
        new CustomError(
          `Validation failed: ${validationResult.error.issues.map((i) => i.message).join(", ")}`,
          400,
        ),
      );
    }

    const data = validationResult.data;

    const existingLawyer = await Lawyer.findOne({ email: data.email });
    if (existingLawyer) {
      return next(new CustomError("Email already registered", 400));
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const newLawyer = new Lawyer({
      ...data,
      password: hashedPassword,
    });

    await newLawyer.save();

    // Automatically create an empty lawyer profile
    try {
      const profile = await LawyerProfile.create({
        lawyerId: (newLawyer._id as string).toString(),
        bio: "",
        profilePic: "",
        coverPic: "",
      });

      newLawyer.profileId = profile._id as mongoose.Types.ObjectId;
      await newLawyer.save();
    } catch (profileError) {
      console.error("Failed to create lawyer profile:", profileError);
      // Note: We don't fail the registration if profile creation fails
      // The profile can be created later if needed
    }

    res.status(201).json({
      success: true,
      message: "Lawyer registered successfully",
      data: {
        id: newLawyer._id,
        firstName: newLawyer.firstName,
        email: newLawyer.email,
        role: "lawyer",
      },
    });
  },
);

//  Login
export const login = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    let user = null;
    // Debug logging
    console.log("Request body:", req.body);

    const { role, email, password } = req.body;

    if (!role) {
      return next(new CustomError("Role is required", 400));
    }

    if (role !== "client" && role !== "lawyer") {
      return next(new CustomError("Invalid role for this endpoint", 400));
    }
    if (!email || !password) {
      return next(new CustomError("Please provide email and password", 400));
    }

    if (role === "client") {
      user = await Client.findOne({ email }).select("+password");
    } else if (role === "lawyer") {
      user = await Lawyer.findOne({ email }).select("+password");
    }
    if (!user) {
      return next(new CustomError("Invalid email or password", 401));
    } // Check suspension
    if ((user as any).isSuspended) {
      const now = new Date();
      const suspendedUntil = (user as any).suspendedUntil;
      // Permanent suspension
      // if (!suspendedUntil) {
      //   return next(
      //     new CustomError(
      //       `Your account is suspended.${
      //         (user as any).suspensionReason
      //           ? ` Reason: ${(user as any).suspensionReason}`
      //           : ""
      //       }`,
      //       403,
      //     ),
      //   );
      // }
      // Temporary suspension still active
      if (new Date(suspendedUntil) > now) {
        return next(
          new CustomError(
            `Your account is suspended until ${new Date(
              suspendedUntil,
            ).toLocaleDateString()}.${
              (user as any).suspensionReason
                ? ` Reason: ${(user as any).suspensionReason}`
                : ""
            }`,
            403,
          ),
        );
      }

      // Suspension expired → auto unsuspend
      user.isSuspended = false;
      user.suspendedAt = null;
      user.suspendedUntil = null;
      user.suspensionReason = "";
      await user.save();
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return next(new CustomError("Invalid email or password", 401));
    }
    if (role === "lawyer" && !(user as any).isVerified) {
      return next(
        new CustomError(
          "Your account is not verified yet. Please wait for admin approval.",
          403,
        ),
      );
    }
    const fullName = `${user.firstName} ${user.lastName || ""}`.trim();
    const token = generateToken((user as any)._id.toString(), role, fullName);

    // res.cookie("jwt", token, {
    //   httpOnly: true,
    //   secure: process.env.NODE_ENV === "production",
    //   sameSite: "none",
    //   maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    // });
    console.log("user authenticated:", {
      id: user._id,
      email: user.email,
      role,
    });

    return res.status(200).json({
      success: true,
      token,
      data: {
        id: user._id,

        name: fullName,
        email: user.email,
        role,
      },
    });
  },
);

//  Logout
export const logout = asyncErrorHandler(
  async (_req: Request, res: Response) => {
    res.cookie("jwt", "", {
      httpOnly: true,
      expires: new Date(0),
      sameSite: "none",
      secure: process.env.NODE_ENV === "production",
    });

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  },
);

//protect
export const protect = asyncErrorHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    // console.log("Protect middleware invoked");
    // Read the token and check if it exists
    const testToken = req.headers.authorization;
    // console.log("Authorization Header:", testToken);
    let token;
    if (testToken && testToken.startsWith("bearer")) {
      token = testToken.split(" ")[1];
    }
    if (!token) {
      return next(new CustomError("You are not logged in!", 401));
    }

    // console.log("Token extracted:", token);
    //validate the token
    const decodedToken = jwt.verify(
      token,
      process.env.JWT_SECRET as string,
    ) as DecodedToken;

    console.log(decodedToken);

    // Check if user exists based on role
    let user;
    if (decodedToken.role === "client") {
      user = await Client.findById(decodedToken.id).select("-password");
    } else if (decodedToken.role === "lawyer") {
      user = await Lawyer.findById(decodedToken.id).select("-password");
    } else if (decodedToken.role === "admin") {
      console.log("Admin token detected, creating admin user object");
      user = { _id: decodedToken.id, role: "admin" }; // Admin user object can be minimal since we don't have a database entry for it
    }

    if (!user) {
      return next(
        new CustomError(
          "The user belonging to this token no longer exists",
          401,
        ),
      );
    }
    // console.log("Authenticated User Found:", user);
    // Add user to request object
    (req as any).user = {
      id: decodedToken.id,
      role: decodedToken.role,
      iat: decodedToken.iat,
      exp: decodedToken.exp,
    };
    console.log("Authenticated User:", (req as any).user);
    //if the user changed password after the token was issued
    //Allow user to access the route
    next();
  },
);

//admin login

export const adminLogin = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    // 1. Check if fields are provided
    if (!email || !password) {
      return next(new CustomError("Email and password are required", 400));
    }

    // 2. Compare with .env values
    if (
      email !== process.env.ADMIN_EMAIL ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return next(new CustomError("Invalid admin credentials", 401));
    }

    // 3. Generate token (optional but recommended)
    const token = generateToken(
      process.env.ADMIN_ID as string,
      "admin",
      "Admin",
    );

    // 4. Send response
    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      token,
    });
  },
);

export const getAllLawyers = asyncErrorHandler(
  async (_req: Request, res: Response) => {
    const lawyers = await Lawyer.find()
      .select("-password") // hide sensitive data
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: lawyers.length,
      data: lawyers,
    });
  },
);

export const getLawyerById = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    const lawyer = await Lawyer.findById(id).select("-password");

    if (!lawyer) {
      return next(new CustomError("Lawyer not found", 404));
    }

    res.status(200).json({
      success: true,
      data: lawyer,
    });
  },
);

export const verifyLawyer = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    const lawyer = await Lawyer.findById(id);

    if (!lawyer) {
      return next(new CustomError("Lawyer not found", 404));
    }

    if (lawyer.isVerified) {
      return next(new CustomError("Lawyer is already verified", 400));
    }

    lawyer.isVerified = true;
    await lawyer.save();

    console.log(
      `Lawyer ${lawyer.firstName} ${lawyer.lastName} has been verified. ${lawyer}`,
    );

    res.status(200).json({
      success: true,
      message: "Lawyer verified successfully",
      data: lawyer,
    });
  },
);

export const isAdmin = asyncErrorHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const user = (req as any).user;
    console.log("Checking admin access for user:", user);

    if (!user || user.role !== "admin") {
      return next(new CustomError("Access denied. Admin only.", 403));
    }
    next();
  },
);

// Get User Basic Info
export const getUserBasicInfo = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.params;

    if (!userId) {
      return next(new CustomError("User ID is required", 400));
    }

    // Try to find in Client model first
    let user = await Client.findById(userId).select("firstName lastName email");
    let role = "client";

    if (!user) {
      // If not found in Client, try Lawyer model
      user = await Lawyer.findById(userId).select("firstName lastName email");
      role = "lawyer";
    }

    if (!user) {
      return next(new CustomError("User not found", 404));
    }

    const name = `${user.firstName} ${user.lastName || ""}`.trim();

    res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        name,
        role,
      },
    });
  },
);

export const suspendUser = asyncErrorHandler(async (req, res, _next) => {
  const { role, id } = req.params;
  const { days, reason } = req.body;
  const until = days
    ? new Date(Date.now() + Number(days) * 24 * 60 * 60 * 1000)
    : null;
  let user;

  if (role.toLowerCase() === "lawyer") {
    user = await Lawyer.findByIdAndUpdate(
      id,
      {
        isSuspended: true,
        suspendedAt: new Date(),
        suspendedUntil: until,
        suspensionReason: reason,
      },
      { new: true },
    );
  } else if (role.toLowerCase() === "client") {
    user = await Client.findByIdAndUpdate(
      id,
      {
        isSuspended: true,
        suspendedAt: new Date(),
        suspendedUntil: until,
        suspensionReason: reason,
      },
      { new: true },
    );
  }
  console.log("Suspended user: ", user);
  res.json({
    success: true,
    message: "User suspended",
    user,
  });
});
