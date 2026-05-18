import jwt from "jsonwebtoken";

export const generateToken = (_id: string, role: string, name: string): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("Missing JWT secret in environment variables");
  }

  const payload = { id: _id, role, name };
  
  // Use string literal or number for expiresIn - no need for complex typing
  return jwt.sign(payload, secret, {
    expiresIn: "7d"
  });
};
