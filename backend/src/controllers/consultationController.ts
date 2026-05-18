/// <reference path="../types/express.d.ts" />

import { Request, Response, NextFunction } from "express";
import Consultation from "../models/consultaionModel";
import { LawyerProfile } from "../models/lawyerProfileModel";
import ChatRoom from "../models/chatRoomModel";
import asyncErrorHandler from "../utils/asyncErrorHandler";
import { CustomError } from "../utils/customError";
import { console } from "inspector";

export const requestConsultation = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const clientId = req?.user?.id;
    const { lawyerId, subject, description } = req.body;

    const existing = await Consultation.findOne({
      clientId,
      lawyerId,
      status: { $in: ["pending", "active"] },
    });

    if (existing) {
      return next(
        new CustomError("Consultation already requested or active", 400),
      );
    }

    const consultation = await Consultation.create({
      clientId,
      lawyerId,
      subject,
      description,
    });
    console.log(consultation);

    res.status(201).json({
      message: "Consultation created.",
      data: consultation,
    });
  },
);

export const acceptConsultation = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const lawyerId = req?.user?.id;
    const consultation = await Consultation.findById(req.params.id);
    if (!consultation) {
      return next(new CustomError("Consultation not found.", 404));
    } else {
      // Only assigned lawyer can reject
      if (consultation.lawyerId.toString() !== lawyerId) {
        return next(new CustomError("Unauthorized action", 403));
      }
      // Only pending consultations can be accepted
      if (consultation.status !== "pending") {
        return next(
          new CustomError("Only pending consultations can be accepted.", 400),
        );
      }
      consultation.status = "active";
      consultation.startedAt = new Date();
      const chatRoom = await ChatRoom.create({
        consultationId: consultation._id,
        clientId: consultation.clientId,
        lawyerId: consultation.lawyerId,
      });

      consultation.chatRoomId = chatRoom._id;

      await consultation.save();
      console.log(consultation);
    }

    res.json({
      message: "Consultation accepted",
      data: consultation,
    });
  },
);

export const rejectConsultation = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const lawyerId = req?.user?.id;
    const consultationId = req.params.id;

    const consultation = await Consultation.findById(consultationId);

    if (!consultation) {
      return next(new CustomError("Consultation not found.", 404));
    } else {
      // Only assigned lawyer can reject
      if (consultation.lawyerId.toString() !== lawyerId) {
        return next(new CustomError("Unauthorized action", 403));
      }
      // Only pending consultations can be rejected
      if (consultation.status !== "pending") {
        return next(
          new CustomError("Only pending consultations can be rejected.", 400),
        );
      }

      consultation.status = "rejected";

      await consultation.save();
      console.log(consultation);

      res.json({
        message: "Consultation rejected successfully",
        data: consultation,
      });
    }
  },
);

export const completeConsultation = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const lawyerId = req?.user?.id;
    const consultationId = req.params.id;

    const consultation = await Consultation.findById(consultationId);

    if (!consultation) {
      next(new CustomError("Consultation not found", 404));
    } else {
      // Only lawyer can complete
      if (consultation.lawyerId.toString() !== lawyerId) {
        next(new CustomError("Unauthorized action", 403));
      }

      if (consultation.status !== "active") {
        next(
          new CustomError("Only active consultations can be completed", 400),
        );
      }

      consultation.status = "completed";
      consultation.endedAt = new Date();

      await consultation.save();

      res.json({
        message: "Consultation completed successfully",
        data: consultation,
      });
    }
  },
);

export const getLawyerConsultations = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const lawyerId = req?.user?.id;
    const { status } = req.query;

    let filter: any = { lawyerId };

    if (status) {
      filter.status = status;
    }

    const consultations = await Consultation.find(filter)
      .populate("clientId", "_id firstName lastName email")
      .sort({ createdAt: -1 });

    if (!consultations) next(new CustomError("Consultations not found", 404));

    res.status(200).json({
      count: consultations.length,
      data: consultations,
    });
  },
);

//allows clients to see all consultations they have created.

export const getClientConsultations = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const clientId = req?.user?.id;
    const { status } = req.query;

    let filter: any = { clientId };

    if (status) {
      filter.status = status;
    }

    const consultations = await Consultation.find(filter)
      .populate("lawyerId", "_id firstName lastName email")
      .sort({ createdAt: -1 });

    console.log(consultations);

    const consultationsWithProfile = await Promise.all(
      consultations.map(async (consultation) => {
        const profile = await LawyerProfile.findOne({
          lawyerId: consultation.lawyerId._id,
        }).select("profilePic bio");

        return {
          ...consultation.toObject(),
          lawyerProfile: profile,
        };
      }),
    );

    console.log(consultationsWithProfile);

    if (!consultations) next(new CustomError("Consultations not found.", 404));
    res.json({
      count: consultations.length,
      data: consultationsWithProfile,
    });
  },
);

export const startConsultation = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const lawyerId = req?.user?.id;
    const consultation = await Consultation.findById(req.params.id);
    if (!consultation) {
      return next(new CustomError("Consultation not found.", 404));
    } else {
      // Only assigned lawyer can reject
      if (consultation.lawyerId.toString() !== lawyerId) {
        return next(new CustomError("Unauthorized action", 403));
      }
      // Only pending consultations can be accepted
      if (consultation.status !== "pending") {
        return next(
          new CustomError("Only pending consultations can be accepted.", 400),
        );
      }
      consultation.status = "active";
      consultation.startedAt = new Date();
      const chatRoom = await ChatRoom.create({
        consultationId: consultation._id,
        clientId: consultation.clientId,
        lawyerId: consultation.lawyerId,
      });

      consultation.chatRoomId = chatRoom._id;

      await consultation.save();
      console.log(consultation);
    }

    res.json({
      message: "Consultation accepted",
      data: consultation,
    });
  },
);