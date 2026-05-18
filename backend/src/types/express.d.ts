import { JwtPayload } from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: "client" | "lawyer";
        iat?: number;
        exp?: number;
      } & JwtPayload;
      io?: Server;
    }
  }
}

export {};