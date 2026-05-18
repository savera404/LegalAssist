import express, { Application } from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import authRouter from "./routes/authRoute";
import categoryRouter from "./routes/categoryRoute";
import subCategoryRouter from "./routes/subCategoryRoute";
import lawRouter from "./routes/lawRoute";
import caseRouter from "./routes/caseRoute";
import postRouter from "./routes/postRoute";
import commentRouter from "./routes/commentRoute";
import lawyerProfileRouter from "./routes/lawyerProfileRoute";
import consultationRouter from "./routes/consultationRoute";
import messageRouter from "./routes/messageRoute";
import adminRouter from "./routes/adminRoute"
import chatRoomRouter from "./routes/chatRoomRoute";
import complaintRouter from "./routes/complaintRoute";
import paymentRouter from "./routes/paymentRoute";
import { globalErrorHandler } from "./controllers/errorController";
import { createServer } from "http";
import { Server } from "socket.io";

dotenv.config();

const app: Application = express();

// Middleware
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(cookieParser()); // Add cookie parser middleware

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000", // your frontend origin
    methods: ["GET", "POST"],
    credentials: true,
  },
});
// Attach io to every request
app.use((req, _res, next) => {
  (req as any).io = io; // temporarily cast to any to satisfy TS
  next();
});

// Serve static files from public directory
app.use("/uploads", express.static(path.join(__dirname, "../public")));


// Routes
app.use("/api/auth", authRouter);
app.use("/api/categories", categoryRouter); 
app.use("/api/subCategories", subCategoryRouter);
app.use("/api/laws", lawRouter);
app.use("/api/cases", caseRouter);
app.use("/api/posts", postRouter); 
app.use("/api/comments", commentRouter);
app.use("/api/lawyer-profile", lawyerProfileRouter);
app.use("/api/consultations", consultationRouter);
app.use("/api/messages", messageRouter);
app.use("/api/chatRooms", chatRoomRouter);
app.use("/api/complaints", complaintRouter);
app.use("/api/admin", adminRouter);
app.use("/api/payments", paymentRouter);


// Global error handler
app.use(globalErrorHandler);
const onlineUsers: { [key: string]: string } = {};

// Handle socket connections
io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  socket.on("register", (userId) => {
    onlineUsers[userId] = socket.id;
    console.log("User registered:", userId, socket.id);
  });

  // Join a room (one room per consultation)
  socket.on("joinRoom", (roomId) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room ${roomId}`);
  });



  // Listen for new messages
  socket.on("sendMessage", (data) => {
    const { chatRoomId, message } = data;

    // Emit the message to everyone in the room
    console.log(`Emitting message to room ${chatRoomId}:`, message);  
    io.to(chatRoomId).emit("receiveMessage", message);
  });

  socket.on("call-user", ({ toUserId, fromUserId, roomId, fromName }) => {
    console.log("CALL REQUEST:", toUserId, fromUserId);
    console.log("Online users:", onlineUsers);
    const receiverSocket = onlineUsers[toUserId];

    if (receiverSocket) {
      io.to(receiverSocket).emit("incoming-call", {
        fromUserId,
        roomId,
        fromName,
      });
      console.log("Call request sent from:", fromName);
    }
  });

  socket.on("accept-call", ({ toUserId, roomId }) => {
    const callerSocket = onlineUsers[toUserId];

    io.to(callerSocket).emit("call-accepted", {
      roomId
    });
  });

  socket.on("reject-call", ({ toUserId }) => {
    const callerSocket = onlineUsers[toUserId];

    io.to(callerSocket).emit("call-rejected");
  });

  socket.on("end-call", ({ roomId, toUserId }) => {
    console.log("End call requested for room:", roomId, "to user:", toUserId);
    const targetSocketId = onlineUsers[toUserId];

    if (targetSocketId) {
      console.log("Notifying receiver:", targetSocketId);
      io.to(targetSocketId).emit("end-call", {
        roomId,
      });
    } else {
      console.log("Target user not found in onlineUsers");
    }
  });

  socket.on("cancel-call", ({ toUserId, roomId }) => {
    console.log("Call cancelled before pickup");

    const receiverSocket = onlineUsers[toUserId];

    if (receiverSocket) {
      io.to(receiverSocket).emit("call-cancelled", {
        roomId,
      });
    }
  });

  socket.on("webrtc-offer", ({ toUserId, offer }) => {
    const receiverSocket = onlineUsers[toUserId];
    io.to(receiverSocket).emit("webrtc-offer", { offer });
  });

  socket.on("webrtc-answer", ({ toUserId, answer }) => {
    const receiverSocket = onlineUsers[toUserId];
    io.to(receiverSocket).emit("webrtc-answer", { answer });
  });

  socket.on("ice-candidate", ({ toUserId, candidate }) => {
    const receiverSocket = onlineUsers[toUserId];
    io.to(receiverSocket).emit("ice-candidate", { candidate });
  });

  socket.on("disconnect", () => {
    for (const userId in onlineUsers) {
      if (onlineUsers[userId] === socket.id) {
        delete onlineUsers[userId];
        break;
      }
    }

    console.log("Client disconnected:", socket.id);
  });
});


export {app, httpServer};
