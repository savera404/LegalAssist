import { Server } from "socket.io";
import { Request } from "express";

// Extend Express Request
export interface SocketRequest extends Request {
  io: Server; // our Socket.IO server instance
}