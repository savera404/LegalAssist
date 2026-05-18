import Message from "../models/messageModel";
import Consultation from "../models/consultaionModel"
import asyncErrorHandler from "../utils/asyncErrorHandler";
import { Request, Response, NextFunction } from "express";
import { CustomError } from "../utils/customError";
import { Lawyer } from "../models/lawyerModel";
import { Client } from "../models/clientModel";
import chatRoomModel from "../models/chatRoomModel";
// Max edit/delete time in minutes
const MESSAGE_EDIT_WINDOW = 5;


export const sendMessage = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const senderId = req.user?.id;
    const senderRole = req.user?.role;

    const { consultationId, text } = req.body;
    const attachment = req.file;

    if (!text && !attachment) {
      return next(new CustomError("Message must have text or attachment", 400));
    }

    console.log("Attachment: ", attachment)
    console.log("Message Data: ", { consultationId, text, senderId, senderRole })
    const consultation = await Consultation.findById(consultationId);

    if (!consultation) {
      return next(new CustomError("Consultation not found", 404));
    }

    const chatRoomId = consultation.chatRoomId?.toString();

    // ✅ Check access
    const isClient = consultation.clientId.toString() === senderId;
    const isLawyer = consultation.lawyerId.toString() === senderId;

    if (!isClient && !isLawyer) {
      return next(new CustomError("You are not part of this consultation", 403));
    }

    // ✅ Must be active
    if (consultation.status !== "active") {
      return next(new CustomError("Consultation is not active", 400));
    }

    const chatRoom = await chatRoomModel.findById(chatRoomId);

    if (!chatRoom) {
      return next(new CustomError("Chat room not found", 404));
    }

    if (chatRoom.isBlocked) {
      return next(new CustomError("Chat is blocked by lawyer", 403));
    }

    // ✅ Payment check
    if (senderRole === "client" && consultation.paymentStatus !== "paid") {
      if (consultation.messageCount >= consultation.freeMessageLimit) {
        consultation.paymentRequired = true;
        consultation.paymentStatus = "pending";
        await consultation.save();

        return next(
          new CustomError(
            "Free message limit reached. Please pay to continue.",
            403
          )
        );
      }
    }

    //  Create message
    const messageData: any = {
      consultationId,
      senderId,
      senderRole,
      senderModel: senderRole === "lawyer" ? "Lawyer" : "Client",
      text,
    };

    if (attachment) {
      const fileType = attachment.mimetype.startsWith('image/') ? 'image' : 'file';
      messageData.attachment = {
        url: `/uploads/${attachment.filename}`,
        type: fileType,
        name: attachment.originalname,
      };
    }

    const newMessage = await Message.create(messageData);

    
    //  Update consultation
    if (senderRole === "client") consultation.messageCount += 1;
    consultation.lastMessageAt = new Date();
    await consultation.save();

    // Emit real-time message
    req.io.to(chatRoomId).emit("receiveMessage", newMessage);


    let profileImg = null;
    let senderData: any = null;

    if (senderRole === "lawyer") {
      const lawyer = await Lawyer.findById(senderId)
        .select("firstName lastName profileId")
        .populate("profileId");

      if (!lawyer) {
        return next(new CustomError("Lawyer not found", 404));
      }

      if (
        lawyer.profileId &&
        typeof lawyer.profileId === "object" &&
        "profilePic" in lawyer.profileId
      ) {
        profileImg = lawyer.profileId.profilePic || null;
      }

      senderData = {
        _id: lawyer._id,
        firstName: lawyer.firstName,
        lastName: lawyer.lastName,
        profileImg,
      };
    } else {
      const client = await Client.findById(senderId).select("firstName lastName");

      if (!client) {
        return next(new CustomError("Client not found", 404));
      }

      senderData = {
        _id: client._id,
        firstName: client.firstName,
        lastName: client.lastName,
        profileImg: null,
      };
    }

    const formattedMessage = {
      _id: newMessage._id,
      consultationId: newMessage.consultationId,
      text: newMessage.text,
      attachment: newMessage.attachment,
      createdAt: newMessage.createdAt,
      sender: senderData,
    };

    req.io?.to(chatRoomId).emit("receiveMessage", formattedMessage);

    res.status(201).json({
      message: "Message sent",
      data: formattedMessage,
    });
  }
);
export const getMessages = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const consultationId = req.params.consultationId;

    const messages = await Message.find({ consultationId })
      .populate({
        path: "senderId",
        select: "firstName lastName",
      })
      .sort({ createdAt: 1 });

    if (!messages) return next(new CustomError("Messages not found", 404));

    const formattedMessages = await Promise.all(
      messages.map(async (msg: any) => {
        let profileImg = null;

        // ✅ ONLY for lawyer
        if (msg.senderRole === "lawyer") {
          const lawyer = await Lawyer.findById(msg.senderId._id)
            .populate("profileId");

          if (
            lawyer?.profileId &&
            typeof lawyer.profileId === "object" &&
            "profilePic" in lawyer.profileId
          ) {
            profileImg = lawyer.profileId.profilePic || null;
          }
        }

        return {
          _id: msg._id,
          consultationId: msg.consultationId,
          text: msg.text,
          attachment: msg.attachment,
          createdAt: msg.createdAt,

          sender: {
            _id: msg.senderId._id,
            firstName: msg.senderId.firstName,
            lastName: msg.senderId.lastName,
            profileImg,
          },
        };
      }));
    res.status(200).json({ data: formattedMessages });
  }
);


export const editMessage = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { messageId, text } = req.body;
    const userId = req.user?.id;

    const message = await Message.findById(messageId);
    if (!message) return next(new CustomError("Message not found", 404));

    // Only sender can edit
    if (message.senderId.toString() !== userId) {
      return next(new CustomError("You can only edit your own messages", 403));
    }

    // Check time window
    const diffMinutes = (Date.now() - message.createdAt.getTime()) / 1000 / 60;
    if (diffMinutes > MESSAGE_EDIT_WINDOW) {
      return next(
        new CustomError(`You can only edit messages within ${MESSAGE_EDIT_WINDOW} minutes`, 403)
      );
    }

    message.text = text;
    await message.save();

    const consultation = await Consultation.findById(message.consultationId);
    if (consultation && consultation.chatRoomId) {
      req.io.to(consultation.chatRoomId.toString()).emit("messageEdited", { messageId, text });
    }

    res.status(200).json({ message: "Message edited", data: message });
  }
);

export const deleteMessage = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { messageId } = req.body;
    const userId = req.user?.id;

    const message = await Message.findById(messageId);
    if (!message) return next(new CustomError("Message not found", 404));

    // Only sender can delete
    if (message.senderId.toString() !== userId) {
      return next(new CustomError("You can only delete your own messages", 403));
    }

    // Check time window
    const diffMinutes = (Date.now() - message.createdAt.getTime()) / 1000 / 60;
    if (diffMinutes > MESSAGE_EDIT_WINDOW) {
      return next(
        new CustomError(`You can only delete messages within ${MESSAGE_EDIT_WINDOW} minutes`, 403)
      );
    }

    const consultationId = message.consultationId;
    await message.deleteOne();

    const consultation = await Consultation.findById(consultationId);
    if (consultation && consultation.chatRoomId) {
      req.io.to(consultation.chatRoomId.toString()).emit("messageDeleted", { messageId });
    }

    res.status(200).json({ message: "Message deleted", data: messageId });
  }
);

