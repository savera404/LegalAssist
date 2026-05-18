import mongoose from "mongoose";

// Every consultation request will create one record here
const consultationSchema = new mongoose.Schema(
{
    clientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Client",
        required: true
    },

    lawyerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lawyer",
        required: true
    },

    status: {
        type: String,
        enum: ["pending", "active", "rejected", "completed", "expired"],
        default: "pending"
    },

    subject:{
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },

    chatRoomId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ChatRoom"
    },

    messageCount: {
        type: Number,
        default: 0
    },

    freeMessageLimit: {
        type: Number,
        default: 5
    },

    freeTimeLimit: {
        type: Number,
        default: 10
    },

    paymentRequired: {
        type: Boolean,
        default: false
    },

    paymentStatus: {
        type: String,
        enum: ["not_required", "pending", "paid"],
        default: "not_required"
    },

    videoCall: {
        roomId: {
            type: String
        },
        status: {
            type: String,
            enum: ["idle", "calling", "accepted", "rejected", "ended"],
            default: "idle"
        },
        startedAt: Date,
        endedAt: Date
    },

    lastMessageAt: Date,

    startedAt: Date,

    endedAt: Date,
},
{ timestamps: true }
);

export default mongoose.model("Consultation", consultationSchema);