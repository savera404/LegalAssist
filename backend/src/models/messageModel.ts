import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
{
    consultationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Consultation",
        required: true
    },

    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: "senderModel",
    },
    senderModel: {
        type: String,
        required: true,
        enum: ["Client", "Lawyer"],
    },

    senderRole: {
        type: String,
        enum: ["client", "lawyer"],
        required: true
    },

    text: {
        type: String,
        required: false
    },
    readBy: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "senderRole"
    },
    attachment: {
        url: String,
        type: {
            type: String, // "image" | "file"
        },
        name: String,
    }
},
{ timestamps: true }
);

export default mongoose.model("Message", messageSchema);