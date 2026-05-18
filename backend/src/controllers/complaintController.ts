import { Complaint } from "../models/complaintModel";
import asyncErrorHandler from "../utils/asyncErrorHandler";
import { CustomError } from "../utils/customError";
import { roleToModelFormat } from "../utils/roleToModelFormat";

export const createComplaint = asyncErrorHandler(async (req, res, next) => {
  console.log("Received request to create complaint:", {
    body: req.body,
    files: req.files,
    user: req.user,
  });
  const user = req.user as any;

  const images = req.files
    ? (req.files as Express.Multer.File[]).map((file) => file.filename)
    : [];
  console.log("Received complaint data:", images, req.body);
  const {
    subject,
    category,
    description,
    againstUser,
    againstUserType,
    priority,
  } = req.body;

  // Validation
  if (
    !subject ||
    !category ||
    !description ||
    !againstUser ||
    !againstUserType
  ) {
    res.status(400).json({
      success: false,
      message: "All required fields must be provided.",
    });
    return;
  }

  // Prevent self complaint
  if (user.id.toString() === againstUser.toString()) {
    return next(
      new CustomError("You cannot file a complaint against yourself.", 400),
    );
  }

  const complaint = await Complaint.create({
    subject,
    category,
    description,
    evidenceFiles: images || [],
    createdBy: user.id,
    createdByType: roleToModelFormat(user.role),
    againstUser,
    againstUserType,
    priority: priority || "Medium",
  });

  console.log("New Complaint Created:", complaint);

  res.status(201).json({
    success: true,
    message: "Complaint submitted successfully.",
    complaint,
  });
});

export const getMyComplaints = asyncErrorHandler(async (req, res, _next) => {
  const user = req.user as any;

  // const page = Number(req.query.page) || 1;
  // const limit = Number(req.query.limit) || 10;
  // const skip = (page - 1) * limit;

  const complaints = await Complaint.find({
    createdBy: user.id,
    createdByType: roleToModelFormat(user.role),
  })
    .populate("againstUser", "firstName lastName email profileImage")
    .sort({ createdAt: -1 });
  //   .skip(skip)
  //   .limit(limit);

  const total = await Complaint.countDocuments({
    createdBy: user.id,
    createdByType: roleToModelFormat(user.role),
  });

  console.log("My Complaints:", complaints);

  res.status(200).json({
    success: true,
    total,
    //   page,
    //   pages: Math.ceil(total / limit),
    complaints,
  });
});

export const getAllComplaints = asyncErrorHandler(async (_req, res, _next) => {
  const complaints = await Complaint.find({})
    .populate("againstUser", "firstName lastName email profileImage")
    .populate("createdBy", "firstName lastName email profileImage")
    .sort({ createdAt: -1 });

  const total = await Complaint.countDocuments({});

  console.log("All Complaints:", complaints);

  res.status(200).json({
    success: true,
    total,
    complaints,
  });
});

export const updateComplaintStatus = asyncErrorHandler(
  async (req, res, next) => {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const allowedStatuses = [
      "Pending",
      "Under Review",
      "Resolved",
      "Rejected",
      "Closed",
    ];

    // Find complaint
    const complaint = await Complaint.findById(id)
    .populate("againstUser", "firstName lastName email profileImage")
    .populate("createdBy", "firstName lastName email profileImage");

    if (!complaint) {
      return next(new CustomError("Complaint not found.", 404));
    }

    // Validate status
    if (!status || !allowedStatuses.includes(status)) {
      return next(new CustomError("Invalid complaint status.", 400));
    }

    // If resolving, notes required
    if (status === "Resolved" && !adminNotes?.trim()) {
      return next(
        new CustomError(
          "Admin notes are required when resolving a complaint.",
          400,
        ),
      );
    }

    // Update status
    complaint.status = status;

    // Save notes if provided
    if (adminNotes !== undefined) {
      complaint.adminNotes = adminNotes.trim();
    }

    // Set resolved date
    if (status === "Resolved") {
      complaint.resolvedAt = new Date();
    }

    await complaint.save();

    res.status(200).json({
      success: true,
      message: "Complaint status updated successfully.",
      complaint,
    });
  },
);
