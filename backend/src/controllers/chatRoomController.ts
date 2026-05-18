import chatRoomModel from "../models/chatRoomModel";
import asyncErrorHandler from "../utils/asyncErrorHandler";
import { CustomError } from "../utils/customError";
import { Request, Response, NextFunction } from "express";
import Consultation from "../models/consultaionModel";

export const getChatRoom = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id;
    const chatRoomId = req.params.chatRoomId;

    // 1. Find chat room
    const chatRoom = await chatRoomModel.findById(chatRoomId);

    if (!chatRoom) {
      return next(new CustomError("Chat room not found", 404));
    }

    // 2. Get consultation (for authorization check)
    const consultation = await Consultation.findById(chatRoom.consultationId);

    if (!consultation) {
      return next(new CustomError("Related consultation not found", 404));
    }

    // 3. Check access (ONLY client or lawyer)
    const isClient = consultation.clientId.toString() === userId;
    const isLawyer = consultation.lawyerId.toString() === userId;

    if (!isClient && !isLawyer) {
      return next(
        new CustomError("You are not allowed to access this chat room", 403),
      );
    }

    // 4. Return enriched chat room
    res.status(200).json({
      message: "Chat room fetched successfully",
      data: {
        _id: chatRoom._id,
        consultationId: chatRoom.consultationId,
        clientId: chatRoom.clientId,
        lawyerId: chatRoom.lawyerId,

        //  blocking info (we will use this later)
        isBlocked: (chatRoom as any).isBlocked ?? false,
        blockedBy: (chatRoom as any).blockedBy ?? null,

        // lastMessageAt: chatRoom.lastMessageAt,
        // lastSeenByClient: chatRoom.lastSeenByClient,
        // lastSeenByLawyer: chatRoom.lastSeenByLawyer,

        isActive: chatRoom.isActive,
        createdAt: chatRoom.createdAt,
        updatedAt: chatRoom.updatedAt,
      },
    });
  },
);

export const blockClient = asyncErrorHandler(async (req, res, next) => {
  const lawyerId = req.user?.id;
  const { chatRoomId, reason } = req.body;

  const chatRoom = await chatRoomModel.findById(chatRoomId);

  if (!chatRoom) {
    return next(new CustomError("Chat room not found", 404));
  }

  if (chatRoom.lawyerId.toString() !== lawyerId) {
    return next(new CustomError("Unauthorized", 403));
  }

  chatRoom.isBlocked = true;
  chatRoom.blockedBy = lawyerId;
  chatRoom.blockReason = reason;

  await chatRoom.save();

  //  real-time notify
  req.io.to(chatRoomId).emit("chatBlocked", {
    chatRoomId: chatRoom._id,
    isBlocked: true,
    blockedBy: req.user?.id,
    blockReason: reason,
  });


  res.json({
    message: "Client blocked successfully",
    data: chatRoom,
  });
});

export const unblockClient = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const lawyerId = req.user?.id;
    const { chatRoomId } = req.body;

    const chatRoom = await chatRoomModel.findById(chatRoomId);

    if (!chatRoom) {
      return next(new CustomError("Chat room not found", 404));
    }

    if (chatRoom.lawyerId.toString() !== lawyerId) {
      return next(new CustomError("Unauthorized", 403));
    }
    chatRoom.isBlocked = false;
    chatRoom.blockedBy = "";
    chatRoom.blockReason = "";

    await chatRoom.save();
    req.io.to(chatRoomId).emit("chatUnBlocked", {
      chatRoomId: chatRoom._id,
      isBlocked: false,
    });

    res.status(200).json({
      message: "Client unblocked successfully",
      data: chatRoom,
    });
  },
);
