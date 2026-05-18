import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { Post } from "../models/postModel";
import { Comment } from "../models/commentModel";
import { Like } from "../models/likeModel";
import { Client } from "../models/clientModel";
import { Lawyer } from "../models/lawyerModel";
import { LawyerProfile } from "../models/lawyerProfileModel";
import asyncErrorHandler from "../utils/asyncErrorHandler";
import { CustomError } from "../utils/customError";
import { checkContentModeration } from "../services/moderation_service";
import { roleToModelFormat } from "../utils/roleToModelFormat";

// Create Post
export const createPost = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { description, isAnonymous } = req.body;
    console.log(
      "Received createPost request with description:",
      description,
      "isAnonymous:",
      isAnonymous,
    );
    const { id, role } = (req as any).user;
    let anonymousValue = false; // Default to false
    if (role === "client") {
      console.log(
        "User is a client, processing isAnonymous value:",
        isAnonymous,
      );
      anonymousValue = String(isAnonymous) === "true";
    }
    console.log(
      "User ID:",
      id,
      "Role:",
      role,
      "Anonymous Value:",
      anonymousValue,
    );

    // Get uploaded image paths if exist - store only filenames
    const images = req.files
      ? (req.files as Express.Multer.File[]).map((file) => file.filename)
      : [];

    if (!description) {
      return next(new CustomError("Description is required", 400));
    }
    const moderation = await checkContentModeration(description);

    if (moderation.status === "BLOCKED") {
      return res.status(400).json({
        message: "Post violates community guidelines",
      });
    }
    const post = await Post.create({
      description,
      images,
      createdBy: id,
      userType: roleToModelFormat(role),
      isAnonymous: anonymousValue,
    });

    // populate creator info so the owner sees their name immediately (even for anonymous posts)
    let createdByObj: any = null;
    let profilePic: string | null = null;

    if (role === "client") {
      const client = await Client.findById(id).select(
        "_id firstName lastName email",
      );
      if (client) createdByObj = client.toObject();
    } else {
      const lawyer = await Lawyer.findById(id).select(
        "_id firstName lastName email",
      );
      if (lawyer) createdByObj = lawyer.toObject();
      const lawyerProfile = await LawyerProfile.findOne({
        lawyerId: String(id),
      }).select("profilePic");
      if (lawyerProfile) profilePic = lawyerProfile.profilePic || null;
    }

    // send back some of the computed fields so frontend can render immediately
    const responsePost = {
      ...post.toObject(),
      createdBy: createdByObj ?? post.createdBy,
      profilePic,
      likeCount: 0,
      isLikedByCurrentUser: false,
      isOwn: true,
    };

    res.status(201).json({
      success: true,
      post: responsePost,
    });
  },
);

// Get All Posts
export const getAllPosts = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id, role } = (req as any).user;
      const userType = roleToModelFormat(role);
      const userObjectId = new mongoose.Types.ObjectId(id);

      console.log("User ID:", id, "User Type:", userType);

      const posts = await Post.aggregate([
        {
          $lookup: {
            from: "likes",
            localField: "_id",
            foreignField: "postId",
            as: "likes",
          },
        },
        {
          $lookup: {
            from: "clients",
            localField: "createdBy",
            foreignField: "_id",
            as: "clientInfo",
          },
        },
        {
          $lookup: {
            from: "lawyers",
            localField: "createdBy",
            foreignField: "_id",
            as: "lawyerInfo",
          },
        },
        {
          $addFields: {
            createdByString: { $toString: "$createdBy" },
          },
        },
        {
          $lookup: {
            from: "lawyerprofiles",
            localField: "createdByString",
            foreignField: "lawyerId",
            as: "lawyerProfile",
          },
        },
        {
          $addFields: {
            likeCount: { $size: "$likes" },
            isLikedByCurrentUser: {
              $in: [
                {
                  $concat: [id, "|", userType],
                },
                {
                  $map: {
                    input: "$likes",
                    as: "like",
                    in: {
                      $concat: [
                        { $toString: "$$like.likedBy" },
                        "|",
                        "$$like.userType",
                      ],
                    },
                  },
                },
              ],
            },
            createdBy: {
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
          $addFields: {
            isOwn: {
              $eq: ["$createdBy._id", userObjectId],
            },
            shouldHideIdentity: {
              $and: [
                { $eq: ["$isAnonymous", true] },
                {
                  $ne: ["$createdBy._id", userObjectId],
                },
              ],
            },
          },
        },
        {
          $addFields: {
            createdBy: {
              $cond: {
                if: "$shouldHideIdentity",
                then: {
                  _id: null,
                  firstName: "Anonymous",
                  lastName: "User",
                  email: null,
                }, // or { firstName: "Anonymous" }
                else: "$createdBy",
              },
            },
          },
        },
        {
          $project: {
            description: 1,
            images: 1,
            userType: 1,
            createdAt: 1,
            updatedAt: 1,
            likeCount: 1,
            isLikedByCurrentUser: 1,
            profilePic: 1,
            isOwn: 1,
            isAnonymous: 1,
            "createdBy._id": 1,
            "createdBy.firstName": 1,
            "createdBy.lastName": 1,
            "createdBy.email": 1,
          },
        },
        { $sort: { createdAt: -1 } },
      ]);

      console.log("Posts found:", posts);

      // Return empty array if no posts - this is not an error condition
      res.status(200).json({
        success: true,
        posts: posts || [],
      });
    } catch (error) {
      console.error("Error in getAllPosts:", error);
      return next(new CustomError("Failed to fetch posts", 500));
    }
  },
);

//Get single Post
export const getPostById = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { postId } = req.params;
    const { id } = (req as any).user;
    console.log("Fetching post with ID:", postId, "for user ID:", id);
    const userObjectId = new mongoose.Types.ObjectId(id);

    const posts = await Post.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(postId) } },

      // Likes lookup
      {
        $lookup: {
          from: "likes",
          localField: "_id",
          foreignField: "postId",
          as: "likes",
        },
      },

      // Client lookup
      {
        $lookup: {
          from: "clients",
          localField: "createdBy",
          foreignField: "_id",
          as: "clientInfo",
        },
      },

      // Lawyer lookup
      {
        $lookup: {
          from: "lawyers",
          localField: "createdBy",
          foreignField: "_id",
          as: "lawyerInfo",
        },
      },

      // Combine user + like count
      {
        $addFields: {
          likeCount: { $size: "$likes" },
          createdBy: {
            $cond: {
              if: { $gt: [{ $size: "$clientInfo" }, 0] },
              then: { $arrayElemAt: ["$clientInfo", 0] },
              else: { $arrayElemAt: ["$lawyerInfo", 0] },
            },
          },
        },
      },

      // Calculate ownership + hiding condition
      {
        $addFields: {
          isOwn: {
            $eq: ["$createdBy._id", userObjectId],
          },
          shouldHideIdentity: {
            $and: [
              { $eq: ["$isAnonymous", true] },
              {
                $ne: ["$createdBy._id", userObjectId],
              },
            ],
          },
        },
      },

      // Hide identity if needed
      {
        $addFields: {
          createdBy: {
            $cond: {
              if: "$shouldHideIdentity",
              then: {
                _id: null,
                firstName: "Anonymous",
                lastName: "User",
                email: null,
              },
              else: "$createdBy",
            },
          },
        },
      },

      // Final projection
      {
        $project: {
          description: 1,
          images: 1,
          userType: 1,
          createdAt: 1,
          updatedAt: 1,
          likeCount: 1,
          isAnonymous: 1,
          isOwn: 1,

          "createdBy._id": 1,
          "createdBy.firstName": 1,
          "createdBy.lastName": 1,
          "createdBy.email": 1,
        },
      },
    ]);

    const post = posts[0];

    if (!post) {
      return next(new CustomError("Post not found", 404));
    }

    res.status(200).json({
      success: true,
      post,
    });
  },
);

// Get all posts of the authenticated user
export const getAllPostsByUserId = asyncErrorHandler(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { id, role } = (req as any).user;
    const userType = roleToModelFormat(role);
    console.log("Fetching own posts for user ID:", id);

    const userObjectId = new mongoose.Types.ObjectId(id);

    const posts = await Post.aggregate([
      // Match only posts by this user
      { $match: { createdBy: userObjectId } },

      // Join likes collection
      {
        $lookup: {
          from: "likes",
          localField: "_id",
          foreignField: "postId",
          as: "likes",
        },
      },

      // Join client and lawyer info
      {
        $lookup: {
          from: "clients",
          localField: "createdBy",
          foreignField: "_id",
          as: "clientInfo",
        },
      },
      {
        $lookup: {
          from: "lawyers",
          localField: "createdBy",
          foreignField: "_id",
          as: "lawyerInfo",
        },
      },

      // Join lawyer profile for profilePic
      { $addFields: { createdByString: { $toString: "$createdBy" } } },
      {
        $lookup: {
          from: "lawyerprofiles",
          localField: "createdByString",
          foreignField: "lawyerId",
          as: "lawyerProfile",
        },
      },

      // Build fields
      {
        $addFields: {
          likeCount: { $size: "$likes" },
          isOwn: true, // always true for own posts
          isLikedByCurrentUser: {
            $in: [
              { $concat: [id, "|", userType] },
              {
                $map: {
                  input: "$likes",
                  as: "like",
                  in: {
                    $concat: [
                      { $toString: "$$like.likedBy" },
                      "|",
                      "$$like.userType",
                    ],
                  },
                },
              },
            ],
          },
          createdBy: {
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

      // Project only required fields
      {
        $project: {
          description: 1,
          images: 1,
          userType: 1,
          isAnonymous: 1,
          isOwn: 1,
          createdAt: 1,
          updatedAt: 1,
          likeCount: 1,
          isLikedByCurrentUser: 1,
          profilePic: 1,
          "createdBy.firstName": 1,
          "createdBy.lastName": 1,
          "createdBy.email": 1,
          "createdBy._id": 1,
        },
      },

      // Latest posts first
      { $sort: { createdAt: -1 } },
    ]);

    console.log("Own posts found:", posts);

    res.status(200).json({
      success: true,
      posts: posts || [],
    });
  },
);

//Get posts by any userId (for public profile viewing)
export const getPostsByUserId = asyncErrorHandler(
  async (req: Request, res: Response, _next: NextFunction) => {
    const profileUserId = req.params.userId;
    const { id, role } = (req as any).user; // Current logged in user
    const userType = roleToModelFormat(role);
    console.log("Fetching posts for user ID:", profileUserId);
    const profileObjectId = new mongoose.Types.ObjectId(profileUserId);
    const currentUserObjectId = new mongoose.Types.ObjectId(id);

    const posts = await Post.aggregate([
      { $match: { createdBy: profileObjectId } },
      {
        $lookup: {
          from: "likes",
          localField: "_id",
          foreignField: "postId",
          as: "likes",
        },
      },
      {
        $lookup: {
          from: "clients",
          localField: "createdBy",
          foreignField: "_id",
          as: "clientInfo",
        },
      },
      {
        $lookup: {
          from: "lawyers",
          localField: "createdBy",
          foreignField: "_id",
          as: "lawyerInfo",
        },
      },
      {
        $addFields: {
          createdByString: { $toString: "$createdBy" },
        },
      },
      {
        $lookup: {
          from: "lawyerprofiles",
          localField: "createdByString",
          foreignField: "lawyerId",
          as: "lawyerProfile",
        },
      },
      {
        $addFields: {
          likeCount: { $size: "$likes" },
          isOwn: { $eq: ["$createdBy", currentUserObjectId] },
          isLikedByCurrentUser: {
            $in: [
              {
                $concat: [id, "|", userType],
              },
              {
                $map: {
                  input: "$likes",
                  as: "like",
                  in: {
                    $concat: [
                      { $toString: "$$like.likedBy" },
                      "|",
                      "$$like.userType",
                    ],
                  },
                },
              },
            ],
          },
          createdBy: {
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
        $addFields: {
          shouldHideIdentity: {
            $and: [
              { $eq: ["$isAnonymous", true] },
              { $ne: ["$createdBy._id", currentUserObjectId] },
            ],
          },
        },
      },
      {
        $addFields: {
          createdBy: {
            $cond: {
              if: "$shouldHideIdentity",
              then: {
                _id: null,
                firstName: "Anonymous",
                lastName: "User",
                email: null,
              },
              else: "$createdBy",
            },
          },
        },
      },
      {
        $project: {
          description: 1,
          images: 1,
          userType: 1,
          isAnonymous: 1,
          isOwn: 1,
          createdAt: 1,
          updatedAt: 1,
          likeCount: 1,
          isLikedByCurrentUser: 1,
          profilePic: 1,
          "createdBy.firstName": 1,
          "createdBy.lastName": 1,
          "createdBy.email": 1,
          "createdBy._id": 1,
        },
      },
      { $sort: { createdAt: -1 } },
    ]);

    console.log(posts);

    // Return empty array if no posts - this is not an error condition
    res.status(200).json({
      success: true,
      posts: posts || [],
    });
  },
);
//Update Post
export const updatePost = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { postId } = req.params;
    console.log("Updating post with ID:", postId, "and body:", req.body);
    const { description } = req.body;
    const { id, role } = (req as any).user;
    const userType = roleToModelFormat(role);

    // const userObjectId = new mongoose.Types.ObjectId(id);

    // Find the post
    const post = await Post.findById(postId);
    if (!post) {
      return next(new CustomError("Post not found", 404));
    }

    // Ensure the logged-in user is the owner
    if (post.createdBy.toString() !== id) {
      return next(new CustomError("Unauthorized access", 403));
    }

    // Update the description (and images if needed)
    post.description = description ?? post.description;
    // const newImages = req.files ? (req.files as Express.Multer.File[]).map(file => file.filename) : [];
    // if (newImages.length > 0) post.images = newImages;

    await post.save();

    // Aggregate updated post for consistent frontend structure
    const updatedPosts = await Post.aggregate([
      { $match: { _id: post._id } },

      // Join likes
      {
        $lookup: {
          from: "likes",
          localField: "_id",
          foreignField: "postId",
          as: "likes",
        },
      },

      // Join client and lawyer info
      {
        $lookup: {
          from: "clients",
          localField: "createdBy",
          foreignField: "_id",
          as: "clientInfo",
        },
      },
      {
        $lookup: {
          from: "lawyers",
          localField: "createdBy",
          foreignField: "_id",
          as: "lawyerInfo",
        },
      },

      // Join lawyer profile
      { $addFields: { createdByString: { $toString: "$createdBy" } } },
      {
        $lookup: {
          from: "lawyerprofiles",
          localField: "createdByString",
          foreignField: "lawyerId",
          as: "lawyerProfile",
        },
      },

      // Add fields
      {
        $addFields: {
          likeCount: { $size: "$likes" },
          isLikedByCurrentUser: {
            $in: [
              { $concat: [id, "|", userType] },
              {
                $map: {
                  input: "$likes",
                  as: "like",
                  in: {
                    $concat: [
                      { $toString: "$$like.likedBy" },
                      "|",
                      "$$like.userType",
                    ],
                  },
                },
              },
            ],
          },
          isOwn: true, // always true for owner
          createdBy: {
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

      // Project only required fields
      {
        $project: {
          description: 1,
          images: 1,
          userType: 1,
          isAnonymous: 1,
          isOwn: 1,
          createdAt: 1,
          updatedAt: 1,
          likeCount: 1,
          isLikedByCurrentUser: 1,
          profilePic: 1,
          "createdBy.firstName": 1,
          "createdBy.lastName": 1,
          "createdBy.email": 1,
          "createdBy._id": 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      post: updatedPosts[0],
    });
  },
);

// Delete Post
export const deletePost = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { postId } = req.params;
    const { id } = (req as any).user;

    const post = await Post.findById(postId);
    if (!post) return next(new CustomError("Post not found", 404));

    if (!post.createdBy.equals(id)) {
      return next(new CustomError("Unauthorized access", 403));
    }

    await Promise.all([
      Comment.deleteMany({ postId }),
      Like.deleteMany({ postId }),
      post.deleteOne(),
    ]);

    res.status(200).json({
      success: true,
      message: "Post deleted successfully",
      deletedPostId: post._id,
    });
  },
);

//Like Post
export const toggleLikePost = asyncErrorHandler(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { postId } = req.params;
    const { id, role } = (req as any).user;

    const like = await Like.findOne({
      postId,
      likedBy: id,
      userType: roleToModelFormat(role),
    });

    if (like) {
      await like.deleteOne();
      return res.status(200).json({
        success: true,
        message: "Post unliked",
      });
    }

    await Like.create({
      postId,
      likedBy: id,
      userType: roleToModelFormat(role),
    });

    return res.status(201).json({
      success: true,
      message: "Post liked",
    });
  },
);
