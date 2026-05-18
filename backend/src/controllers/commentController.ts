import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { Post } from "../models/postModel";
import { Comment } from "../models/commentModel";
import asyncErrorHandler from "../utils/asyncErrorHandler";
import { CustomError } from "../utils/customError";
import { checkContentModeration } from "../services/moderation_service";
import { roleToModelFormat } from "../utils/roleToModelFormat";

//add comments to a post
export const addComment = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { postId } = req.params;
    console.log("Request Body:", req.body);
    const { commentText } = req.body;
    const { id, role } = (req as any).user;

    if (!commentText) {
      return next(new CustomError("Comment text is required", 400));
    }

    const postExists = await Post.findById(postId).lean();
    if (!postExists) {
      return next(new CustomError("Post not found", 404));
    }
    const moderation = await checkContentModeration(commentText);

    if (moderation.status === "BLOCKED") {
      return res.status(400).json({
        message: "Comment violates community guidelines",
      });
    }
    const comment = await Comment.create({
      commentText,
      postId,
      commentedBy: id,
      userType: roleToModelFormat(role),
    });

    // Use aggregation to get comment with profile pic
    const populatedComments = await Comment.aggregate([
      { $match: { _id: comment._id } },
      {
        $lookup: {
          from: "clients",
          localField: "commentedBy",
          foreignField: "_id",
          as: "clientInfo",
        },
      },
      {
        $lookup: {
          from: "lawyers",
          localField: "commentedBy",
          foreignField: "_id",
          as: "lawyerInfo",
        },
      },
      {
        $addFields: {
          commentedByString: { $toString: "$commentedBy" },
        },
      },
      {
        $lookup: {
          from: "lawyerprofiles",
          localField: "commentedByString",
          foreignField: "lawyerId",
          as: "lawyerProfile",
        },
      },
      {
        $addFields: {
          commentedBy: {
            $cond: {
              if: { $gt: [{ $size: "$clientInfo" }, 0] },
              then: { $arrayElemAt: ["$clientInfo", 0] },
              else: { $arrayElemAt: ["$lawyerInfo", 0] },
            },
          },
          profilePic: {
            $cond: {
              if: {
                $and: [
                  { $eq: ["$userType", "Lawyer"] },
                  { $gt: [{ $size: "$lawyerProfile" }, 0] },
                ],
              },
              then: {
                $let: {
                  vars: { profile: { $arrayElemAt: ["$lawyerProfile", 0] } },
                  in: "$$profile.profilePic",
                },
              },
              else: null,
            },
          },
        },
      },
      {
        $project: {
          commentText: 1,
          postId: 1,
          userType: 1,
          createdAt: 1,
          updatedAt: 1,
          profilePic: 1,
          "commentedBy._id": 1,
          "commentedBy.firstName": 1,
          "commentedBy.lastName": 1,
          "commentedBy.email": 1,
        },
      },
    ]);

    const populatedComment = populatedComments[0];

    res.status(201).json({
      success: true,
      comment: populatedComment,
    });
  },
);

// get all comments for a post
export const getCommentsByPost = asyncErrorHandler(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { postId } = req.params;

    const comments = await Comment.aggregate([
      { $match: { postId: new mongoose.Types.ObjectId(postId) } },
      {
        $lookup: {
          from: "clients",
          localField: "commentedBy",
          foreignField: "_id",
          as: "clientInfo",
        },
      },
      {
        $lookup: {
          from: "lawyers",
          localField: "commentedBy",
          foreignField: "_id",
          as: "lawyerInfo",
        },
      },
      {
        $addFields: {
          commentedByString: { $toString: "$commentedBy" },
        },
      },
      {
        $lookup: {
          from: "lawyerprofiles",
          localField: "commentedByString",
          foreignField: "lawyerId",
          as: "lawyerProfile",
        },
      },
      {
        $addFields: {
          commentedBy: {
            $cond: {
              if: { $gt: [{ $size: "$clientInfo" }, 0] },
              then: { $arrayElemAt: ["$clientInfo", 0] },
              else: { $arrayElemAt: ["$lawyerInfo", 0] },
            },
          },
          profilePic: {
            $cond: {
              if: {
                $and: [
                  { $eq: ["$userType", "Lawyer"] },
                  { $gt: [{ $size: "$lawyerProfile" }, 0] },
                ],
              },
              then: {
                $let: {
                  vars: { profile: { $arrayElemAt: ["$lawyerProfile", 0] } },
                  in: "$$profile.profilePic",
                },
              },
              else: null,
            },
          },
        },
      },
      {
        $project: {
          commentText: 1,
          postId: 1,
          userType: 1,
          createdAt: 1,
          updatedAt: 1,
          profilePic: 1,
          "commentedBy._id": 1,
          "commentedBy.firstName": 1,
          "commentedBy.lastName": 1,
          "commentedBy.email": 1,
        },
      },
      { $sort: { createdAt: -1 } },
    ]);

    // Return empty array if no comments - this is not an error condition
    res.status(200).json({
      success: true,
      comments: comments || [],
    });
  },
);

//update comment
export const updateComment = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { commentId } = req.params;
    const { commentText } = req.body;
    const { id } = (req as any).user;

    if (!commentText) {
      return next(new CustomError("Comment text is required", 400));
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return next(new CustomError("Comment not found", 404));
    }

    if (comment.commentedBy.toString() !== id) {
      return next(new CustomError("Unauthorized access", 403));
    }

    comment.commentText = commentText;
    await comment.save();

    // Use aggregation to get comment with profile pic
    const populatedComments = await Comment.aggregate([
      { $match: { _id: comment._id } },
      {
        $lookup: {
          from: "clients",
          localField: "commentedBy",
          foreignField: "_id",
          as: "clientInfo",
        },
      },
      {
        $lookup: {
          from: "lawyers",
          localField: "commentedBy",
          foreignField: "_id",
          as: "lawyerInfo",
        },
      },
      {
        $addFields: {
          commentedByString: { $toString: "$commentedBy" },
        },
      },
      {
        $lookup: {
          from: "lawyerprofiles",
          localField: "commentedByString",
          foreignField: "lawyerId",
          as: "lawyerProfile",
        },
      },
      {
        $addFields: {
          commentedBy: {
            $cond: {
              if: { $gt: [{ $size: "$clientInfo" }, 0] },
              then: { $arrayElemAt: ["$clientInfo", 0] },
              else: { $arrayElemAt: ["$lawyerInfo", 0] },
            },
          },
          profilePic: {
            $cond: {
              if: {
                $and: [
                  { $eq: ["$userType", "Lawyer"] },
                  { $gt: [{ $size: "$lawyerProfile" }, 0] },
                ],
              },
              then: {
                $let: {
                  vars: { profile: { $arrayElemAt: ["$lawyerProfile", 0] } },
                  in: "$$profile.profilePic",
                },
              },
              else: null,
            },
          },
        },
      },
      {
        $project: {
          commentText: 1,
          postId: 1,
          userType: 1,
          createdAt: 1,
          updatedAt: 1,
          profilePic: 1,
          "commentedBy._id": 1,
          "commentedBy.firstName": 1,
          "commentedBy.lastName": 1,
          "commentedBy.email": 1,
        },
      },
    ]);

    const populatedComment = populatedComments[0];

    res.status(200).json({
      success: true,
      comment: populatedComment,
    });
  },
);

//delete comment
export const deleteComment = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { commentId } = req.params;
    const { id } = (req as any).user;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return next(new CustomError("Comment not found", 404));
    }

    if (comment.commentedBy.toString() !== id) {
      return next(new CustomError("Unauthorized access", 403));
    }

    await comment.deleteOne();

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  },
);
